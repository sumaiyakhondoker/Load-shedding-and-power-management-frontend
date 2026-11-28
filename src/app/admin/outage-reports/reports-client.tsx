"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import {
  fetchAllAreas,
  fetchOutageReport,
  fetchOutageReports,
} from "@/lib/api-data";
import type {
  AuthUser,
  OutagePriority,
  OutageReport,
  OutageStatus,
  PaginationMeta,
} from "@/lib/types";

const statuses: OutageStatus[] = [
  "REPORTED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];
const priorities: OutagePriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const filterSchema = z.object({
  search: z.string().trim().max(100, "Search must be 100 characters or fewer."),
  status: z.union([
    z.enum(statuses as [OutageStatus, ...OutageStatus[]]),
    z.literal(""),
  ]),
  priority: z.union([
    z.enum(priorities as [OutagePriority, ...OutagePriority[]]),
    z.literal(""),
  ]),
  areaId: z.string(),
});
const assignSchema = z.object({
  technicianId: z.uuid("Select a technician."),
});
type FilterValues = z.infer<typeof filterSchema>;
type AssignValues = z.infer<typeof assignSchema>;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

async function fetchTechnicians(): Promise<AuthUser[]> {
  const users: AuthUser[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await apiGet<{ users: AuthUser[]; meta: PaginationMeta }>(
      `/api/v1/admin/users?role=TECHNICIAN&page=${page}&limit=100`,
    );
    users.push(...result.users);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);
  return users;
}

function ReportsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue > 0 && pageValue <= 100000
      ? pageValue
      : 1;
  const search = (params.get("search") ?? "").slice(0, 100);
  const status = statuses.find((value) => value === params.get("status"));
  const priority = priorities.find((value) => value === params.get("priority"));
  const areaId = params.get("areaId") ?? "";
  const filterForm = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    values: { search, status: status ?? "", priority: priority ?? "", areaId },
  });
  const [assigning, setAssigning] = useState<OutageReport | null>(null);
  const [rejecting, setRejecting] = useState<OutageReport | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const assignForm = useForm<AssignValues>({
    resolver: zodResolver(assignSchema),
    values: { technicianId: assigning?.assignedTechnicianId ?? "" },
  });
  const technicianId = useWatch({
    control: assignForm.control,
    name: "technicianId",
  });
  const queryClient = useQueryClient();
  const reportsQuery = useQuery({
    queryKey: [
      "outage-reports",
      "admin",
      page,
      search,
      status,
      areaId,
      priority,
    ],
    queryFn: ({ signal }) =>
      fetchOutageReports(
        {
          page,
          limit: 10,
          search: search || undefined,
          status,
          areaId: areaId || undefined,
          priority,
        },
        signal,
      ),
  });
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const techniciansQuery = useQuery({
    queryKey: ["admin", "technicians"],
    queryFn: fetchTechnicians,
  });
  const detailQuery = useQuery({
    queryKey: ["outage-reports", "detail", selectedId],
    queryFn: ({ signal }) => fetchOutageReport(selectedId ?? "", signal),
    enabled: Boolean(selectedId),
  });
  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }
  const assign = useMutation({
    mutationFn: ({ technicianId }: AssignValues) =>
      apiPatch<OutageReport>(`/api/v1/outage-reports/${assigning?.id}/assign`, {
        technicianId,
      }),
    onSuccess: () => {
      toast.success("Technician assigned");
      setAssigning(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(error.message),
  });
  const reject = useMutation({
    mutationFn: (id: string) =>
      apiPatch<OutageReport>(`/api/v1/outage-reports/${id}/status`, {
        status: "REJECTED",
      }),
    onSuccess: () => {
      toast.success("Report rejected");
      setRejecting(null);
      void queryClient.invalidateQueries();
    },
    onError: (error) => toast.error(error.message),
  });
  const reports = reportsQuery.data?.reports;

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Review outage reports"
        subtitle="Assign technicians and track repair progress"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <h1 className="text-2xl font-bold">Report review queue</h1>
        <p className="mt-2 text-sm text-[#647980]">
          Customer reported outages across the network.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <form
            id="report-search-form"
            className="flex items-center gap-2"
            onSubmit={filterForm.handleSubmit(({ search }) =>
              navigate({ search, page: null }),
            )}
            noValidate
          >
            <input
              type="search"
              {...filterForm.register("search")}
              aria-label="Search report title or description"
              aria-invalid={!!filterForm.formState.errors.search}
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
              placeholder="Search reports"
            />
            {filterForm.formState.errors.search && (
              <span className="text-xs text-[#8d302a]">
                {filterForm.formState.errors.search.message}
              </span>
            )}
          </form>
          <select
            aria-label="Filter report status"
            {...filterForm.register("status", {
              onChange: (event) =>
                navigate({ status: event.target.value, page: null }),
            })}
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter report priority"
            {...filterForm.register("priority", {
              onChange: (event) =>
                navigate({ priority: event.target.value, page: null }),
            })}
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All priorities</option>
            {priorities.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter report area"
            {...filterForm.register("areaId", {
              onChange: (event) =>
                navigate({ areaId: event.target.value, page: null }),
            })}
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All areas</option>
            {areasQuery.data?.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            form="report-search-form"
            className="h-11 rounded-xl px-4"
          >
            Search
          </Button>
        </div>
        <section
          className="mt-5 rounded-[14px] bg-white p-5"
          aria-label="Outage report queue"
        >
          {reportsQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {reportsQuery.isError && (
            <div role="alert">
              Could not load reports. {reportsQuery.error.message}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => reportsQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}
          {reports?.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No reports match these filters.
            </p>
          )}
          {reports?.map((report) => (
            <article
              key={report.id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div>
                <h2 className="font-semibold">{report.title}</h2>
                <p className="mt-1 text-sm text-[#647980]">
                  {areasQuery.data?.find((area) => area.id === report.areaId)
                    ?.name ?? "Area loading"}{" "}
                  · {dateFormat.format(new Date(report.reportedAt))}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#147f73]">
                  {report.status.replaceAll("_", " ")} · {report.priority}{" "}
                  priority
                </p>
                <p className="mt-1 text-xs text-[#647980]">
                  {report.assignedTechnicianId
                    ? `Technician: ${techniciansQuery.data?.find((user) => user.id === report.assignedTechnicianId)?.name ?? report.assignedTechnicianId}`
                    : "Awaiting technician"}
                  {report.resolvedAt
                    ? ` · Resolved ${dateFormat.format(new Date(report.resolvedAt))}`
                    : ""}
                </p>
                {report.resolutionNote && (
                  <p className="mt-2 max-w-xl text-sm text-[#647980]">
                    Resolution: {report.resolutionNote}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedId(report.id)}
                >
                  Details
                </Button>
                {["REPORTED", "ASSIGNED"].includes(report.status) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAssigning(report);
                    }}
                  >
                    Assign
                  </Button>
                )}
                {report.status === "REPORTED" && (
                  <Button
                    variant="destructive"
                    disabled={reject.isPending}
                    onClick={() => setRejecting(report)}
                  >
                    Reject
                  </Button>
                )}
              </div>
            </article>
          ))}
        </section>
        {reportsQuery.data && (
          <nav
            aria-label="Report pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {reportsQuery.data.meta.total} reports · Page {page}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => navigate({ page: String(page - 1) })}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= reportsQuery.data.meta.totalPages}
                onClick={() => navigate({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          </nav>
        )}
        {assigning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
              className="w-full max-w-md rounded-2xl bg-white p-6"
              onSubmit={assignForm.handleSubmit((values) =>
                assign.mutate(values),
              )}
              noValidate
            >
              <h2 className="text-xl font-bold">Assign technician</h2>
              <p className="mt-2 text-sm text-[#647980]">{assigning.title}</p>
              {techniciansQuery.isPending ? (
                <output className="mt-5 block">Loading technicians…</output>
              ) : techniciansQuery.isError ? (
                <p role="alert" className="mt-5 text-red-700">
                  Could not load technicians.{" "}
                  <button
                    type="button"
                    onClick={() => techniciansQuery.refetch()}
                    className="underline"
                  >
                    Retry
                  </button>
                </p>
              ) : (
                <select
                  aria-label="Technician"
                  {...assignForm.register("technicianId")}
                  aria-invalid={!!assignForm.formState.errors.technicianId}
                  className="mt-5 h-11 w-full rounded-xl border border-[#dde8e4] px-3"
                >
                  <option value="">Select technician</option>
                  {techniciansQuery.data?.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} · {user.email}
                    </option>
                  ))}
                </select>
              )}
              {assignForm.formState.errors.technicianId && (
                <p className="mt-2 text-sm text-[#8d302a]">
                  {assignForm.formState.errors.technicianId.message}
                </p>
              )}
              {techniciansQuery.data?.length === 0 && (
                <p className="mt-3 text-sm text-[#647980]">
                  No technicians are available.
                </p>
              )}
              <div className="mt-6 flex gap-2">
                <Button
                  type="submit"
                  disabled={!technicianId || assign.isPending}
                >
                  Assign
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAssigning(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}
        {rejecting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="reject-report-title"
              className="w-full max-w-md rounded-2xl bg-white p-6"
            >
              <h2 id="reject-report-title" className="text-xl font-bold">
                Reject this report?
              </h2>
              <p className="mt-2 text-sm text-[#647980]">
                {rejecting.title} will be marked as rejected. This action is
                only available while the report is reported.
              </p>
              <div className="mt-6 flex gap-2">
                <Button
                  variant="destructive"
                  disabled={reject.isPending}
                  onClick={() => reject.mutate(rejecting.id)}
                >
                  Confirm rejection
                </Button>
                <Button variant="outline" onClick={() => setRejecting(null)}>
                  Cancel
                </Button>
              </div>
            </section>
          </div>
        )}
        {selectedId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-detail-title"
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 id="report-detail-title" className="text-xl font-bold">
                  Outage report details
                </h2>
                <Button variant="outline" onClick={() => setSelectedId(null)}>
                  Close
                </Button>
              </div>
              {detailQuery.isPending && (
                <output className="mt-5 block">Loading report…</output>
              )}
              {detailQuery.isError && (
                <p role="alert" className="mt-5 text-sm text-[#8d302a]">
                  Could not load report. {detailQuery.error.message}{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => void detailQuery.refetch()}
                  >
                    Retry
                  </button>
                </p>
              )}
              {detailQuery.data && (
                <div className="mt-5 space-y-4 text-sm">
                  <div>
                    <h3 className="font-semibold">{detailQuery.data.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-[#647980]">
                      {detailQuery.data.description}
                    </p>
                  </div>
                  <dl className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-3 gap-y-3">
                    {(
                      [
                        ["Report ID", detailQuery.data.id],
                        [
                          "Area",
                          areasQuery.data?.find(
                            (area) => area.id === detailQuery.data.areaId,
                          )?.name ?? detailQuery.data.areaId,
                        ],
                        [
                          "Status",
                          detailQuery.data.status.replaceAll("_", " "),
                        ],
                        ["Priority", detailQuery.data.priority],
                        ["Reported by", detailQuery.data.reportedById],
                        [
                          "Technician",
                          detailQuery.data.assignedTechnicianId
                            ? (techniciansQuery.data?.find(
                                (user) =>
                                  user.id ===
                                  detailQuery.data.assignedTechnicianId,
                              )?.name ?? detailQuery.data.assignedTechnicianId)
                            : "Unassigned",
                        ],
                        [
                          "Reported at",
                          dateFormat.format(
                            new Date(detailQuery.data.reportedAt),
                          ),
                        ],
                        [
                          "Assigned at",
                          detailQuery.data.assignedAt
                            ? dateFormat.format(
                                new Date(detailQuery.data.assignedAt),
                              )
                            : "—",
                        ],
                        [
                          "Resolved at",
                          detailQuery.data.resolvedAt
                            ? dateFormat.format(
                                new Date(detailQuery.data.resolvedAt),
                              )
                            : "—",
                        ],
                        [
                          "Resolution note",
                          detailQuery.data.resolutionNote ?? "—",
                        ],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label} className="contents">
                        <dt className="font-medium text-[#647980]">{label}</dt>
                        <dd className="break-words">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminReportsClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading reports…</output>}
    >
      <ReportsContent />
    </Suspense>
  );
}
