"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useSession } from "@/components/auth/session-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiPatch } from "@/lib/api-client";
import { fetchArea, fetchOutageReport } from "@/lib/api-data";
import type { OutageReport } from "@/lib/types";

const resolutionSchema = z.object({
  resolutionNote: z.string().trim().min(1, "Explain how service was restored"),
});
type ResolutionValues = z.infer<typeof resolutionSchema>;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function TechnicianReportClient() {
  const { id } = useParams<{ id: string }>();
  const { user } = useSession();
  const queryClient = useQueryClient();
  const reportQuery = useQuery({
    queryKey: ["outage-report", id],
    queryFn: ({ signal }) => fetchOutageReport(id, signal),
  });
  const report = reportQuery.data;
  const areaQuery = useQuery({
    queryKey: ["area", report?.areaId],
    queryFn: ({ signal }) => fetchArea(report?.areaId ?? "", signal),
    enabled: !!report?.areaId,
  });
  const form = useForm<ResolutionValues>({
    resolver: zodResolver(resolutionSchema),
    defaultValues: { resolutionNote: "" },
  });
  const update = useMutation({
    mutationFn: (
      input:
        | { status: "IN_PROGRESS" }
        | { status: "RESOLVED"; resolutionNote: string },
    ) => apiPatch<OutageReport>(`/api/v1/outage-reports/${id}/status`, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(["outage-report", id], updated);
      queryClient.invalidateQueries({ queryKey: ["outage-reports"] });
      toast.success(
        updated.status === "RESOLVED" ? "Report resolved" : "Work started",
      );
    },
    onError: (error) => toast.error(error.message),
  });
  const assignedToMe = !!report && report.assignedTechnicianId === user?.id;

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Repair workflow"
        subtitle="Assigned outage report"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <Link
          href="/technician"
          className="text-sm font-semibold text-[#147f73]"
        >
          ← Work queue
        </Link>
        {reportQuery.isPending && (
          <output
            className="mt-6 block h-80 animate-pulse rounded-xl bg-white"
            aria-label="Loading report"
          />
        )}
        {reportQuery.isError && (
          <div role="alert" className="mt-6 rounded-xl bg-white p-6">
            Could not load report. {reportQuery.error.message}{" "}
            <button
              type="button"
              onClick={() => reportQuery.refetch()}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        )}
        {report && (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold">{report.title}</h1>
              <span className="rounded-full bg-[#e5f3ef] px-4 py-2 text-sm font-semibold text-[#147f73]">
                {report.status.replaceAll("_", " ")}
              </span>
            </div>
            <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_367px]">
              <section className="rounded-[14px] bg-white p-6">
                <h2 className="text-xl font-bold">Outage information</h2>
                <dl className="mt-6 space-y-5 text-sm">
                  <div>
                    <dt className="text-[#647980]">Area</dt>
                    <dd className="mt-1 font-semibold">
                      {areaQuery.data?.name ?? "Area loading"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#647980]">Description</dt>
                    <dd className="mt-1 whitespace-pre-wrap">
                      {report.description}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#647980]">Priority</dt>
                    <dd className="mt-1 font-semibold">{report.priority}</dd>
                  </div>
                  <div>
                    <dt className="text-[#647980]">Reported</dt>
                    <dd className="mt-1">
                      {dateFormat.format(new Date(report.reportedAt))}
                    </dd>
                  </div>
                  {report.assignedAt && (
                    <div>
                      <dt className="text-[#647980]">Assigned</dt>
                      <dd className="mt-1">
                        {dateFormat.format(new Date(report.assignedAt))}
                      </dd>
                    </div>
                  )}
                  {report.resolutionNote && (
                    <div>
                      <dt className="text-[#647980]">Resolution note</dt>
                      <dd className="mt-1 whitespace-pre-wrap">
                        {report.resolutionNote}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
              <aside className="h-fit rounded-[14px] bg-white p-6">
                <h2 className="text-xl font-bold">Repair actions</h2>
                <p className="mt-4 text-sm text-[#647980]">
                  Assigned → In progress → Resolved
                </p>
                {!assignedToMe && (
                  <p role="alert" className="mt-5 text-sm text-red-700">
                    Only the assigned technician can update this report.
                  </p>
                )}
                {report.status === "ASSIGNED" && (
                  <Button
                    disabled={!assignedToMe || update.isPending}
                    onClick={() => update.mutate({ status: "IN_PROGRESS" })}
                    className="mt-6 bg-[#147f73] text-white"
                  >
                    Start work
                  </Button>
                )}
                {report.status === "IN_PROGRESS" && (
                  <form
                    onSubmit={form.handleSubmit((values) =>
                      update.mutate({
                        status: "RESOLVED",
                        resolutionNote: values.resolutionNote.trim(),
                      }),
                    )}
                    className="mt-6"
                  >
                    <label
                      htmlFor="resolutionNote"
                      className="text-sm font-semibold"
                    >
                      Resolution note
                    </label>
                    <textarea
                      id="resolutionNote"
                      rows={4}
                      placeholder="Explain how service was restored"
                      className="mt-2 w-full rounded-xl border border-[#dde8e4] bg-[#f4f7f5] p-3 text-sm"
                      {...form.register("resolutionNote")}
                    />
                    {form.formState.errors.resolutionNote && (
                      <p className="mt-1 text-xs text-red-700">
                        {form.formState.errors.resolutionNote.message}
                      </p>
                    )}
                    <Button
                      type="submit"
                      disabled={!assignedToMe || update.isPending}
                      className="mt-3 bg-[#147f73] text-white"
                    >
                      Resolve report
                    </Button>
                  </form>
                )}
                {["RESOLVED", "REJECTED"].includes(report.status) && (
                  <p className="mt-6 text-sm text-[#647980]">
                    No further repair action is available.
                  </p>
                )}
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
