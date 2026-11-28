"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { apiPost } from "@/lib/api-client";
import { fetchAllAreas } from "@/lib/api-data";
import type { OutageReport } from "@/lib/types";

const schema = z.object({
  areaId: z.uuid("Select an area"),
  title: z.string().trim().min(2, "Enter at least two characters").max(255),
  description: z.string().trim().min(1, "Describe the outage"),
});
type FormValues = z.infer<typeof schema>;

export default function NewReportClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { areaId: "", title: "", description: "" },
  });
  const createReport = useMutation({
    mutationFn: (values: FormValues) =>
      apiPost<OutageReport>("/api/v1/outage-reports", values),
    onSuccess: (report) => {
      void queryClient.invalidateQueries();
      toast.success("Outage report submitted");
      form.reset();
      router.push(`/dashboard/reports/${report.id}`);
    },
    onError: (error) => toast.error(error.message),
  });
  const fieldClass =
    "mt-2 w-full rounded-xl border border-[#dde8e4] bg-white px-4 py-3 text-sm text-[#17303b] outline-none focus:border-[#147f73]";
  const labelClass = "block text-xs font-semibold text-[#647980]";

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="report" />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Report an unexpected outage"
          subtitle="Tell us where and what happened"
        />
        <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-10">
          <h1 className="text-2xl font-bold">Report an outage</h1>
          <p className="mt-2 text-sm text-[#647980]">
            Share details so the team can investigate.
          </p>
          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,704px)_minmax(260px,361px)]">
            <form
              onSubmit={form.handleSubmit((values) =>
                createReport.mutate(values),
              )}
              className="rounded-[14px] bg-white p-6"
            >
              <h2 className="mb-6 text-lg font-bold">Outage details</h2>
              <label htmlFor="areaId" className={labelClass}>
                Your area
              </label>
              {areasQuery.isPending ? (
                <output className="mt-2 h-11 animate-pulse rounded-xl bg-[#edf3f0]" />
              ) : areasQuery.isError ? (
                <p role="alert" className="mt-2 text-sm text-red-700">
                  Could not load areas.{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => areasQuery.refetch()}
                  >
                    Retry
                  </button>
                </p>
              ) : (
                <select
                  id="areaId"
                  className={fieldClass}
                  {...form.register("areaId")}
                >
                  <option value="">Select your area</option>
                  {areasQuery.data?.map((area) => (
                    <option value={area.id} key={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              )}
              {areasQuery.data?.length === 0 && (
                <p className="mt-2 text-sm text-[#647980]">
                  No areas are available yet.
                </p>
              )}
              {form.formState.errors.areaId && (
                <p className="mt-1 text-xs text-red-700">
                  {form.formState.errors.areaId.message}
                </p>
              )}
              <label htmlFor="title" className={`${labelClass} mt-6`}>
                What happened?
              </label>
              <input
                id="title"
                placeholder="e.g. No power since 5 PM"
                className={fieldClass}
                {...form.register("title")}
              />
              {form.formState.errors.title && (
                <p className="mt-1 text-xs text-red-700">
                  {form.formState.errors.title.message}
                </p>
              )}
              <label htmlFor="description" className={`${labelClass} mt-6`}>
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe when and where the outage started"
                className={fieldClass}
                {...form.register("description")}
              />
              {form.formState.errors.description && (
                <p className="mt-1 text-xs text-red-700">
                  {form.formState.errors.description.message}
                </p>
              )}
              <Button
                type="submit"
                disabled={createReport.isPending || !areasQuery.data?.length}
                className="mt-5 h-11 bg-[#147f73] px-6 text-white hover:bg-[#106c62]"
              >
                {createReport.isPending && <LoadingIcon />}
                {createReport.isPending ? "Submitting…" : "Submit report"}
              </Button>
            </form>
            <aside className="h-fit rounded-[14px] bg-white p-6">
              <h2 className="text-lg font-bold">Before reporting</h2>
              <ol className="mt-8 space-y-5 text-sm text-[#647980]">
                <li>1. Check planned schedules for your area</li>
                <li>2. Check whether neighbors are affected</li>
                <li>3. Share the location and details</li>
              </ol>
              <Link
                href="/dashboard/schedules"
                className="mt-8 inline-block text-sm font-semibold text-[#147f73] hover:underline"
              >
                View planned schedules →
              </Link>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
