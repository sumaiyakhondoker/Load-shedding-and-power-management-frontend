"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch } from "@/lib/api-client";
import { fetchAllAreas, fetchOutageReports } from "@/lib/api-data";
import type {
  AuthUser,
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
  const [searchDraft, setSearchDraft] = useState(search);
  const status = statuses.find((value) => value === params.get("status"));
  const [assigning, setAssigning] = useState<OutageReport | null>(null);
  const [technicianId, setTechnicianId] = useState("");
  const queryClient = useQueryClient();
  const reportsQuery = useQuery({
    queryKey: ["outage-reports", "admin", page, search, status],
    queryFn: ({ signal }) =>
      fetchOutageReports(
        { page, limit: 10, search: search || undefined, status },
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
  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }
  const assign = useMutation({
    mutationFn: () =>
      apiPatch<OutageReport>(`/api/v1/outage-reports/${assigning?.id}/assign`, {
        technicianId,
      }),
    onSuccess: () => {
      toast.success("Technician assigned");
      setAssigning(null);
      setTechnicianId("");
      queryClient.invalidateQueries({ queryKey: ["outage-reports"] });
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
      queryClient.invalidateQueries({ queryKey: ["outage-reports"] });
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
        <div className="mt-6 flex flex-wrap gap-3">
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              navigate({ search: searchDraft.trim(), page: null });
            }}
          >
            <input
              type="search"
              maxLength={100}
              aria-label="Search report title or description"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
              placeholder="Search reports"
            />
            <Button type="submit">Search</Button>
          </form>
          <select
            aria-label="Filter report status"
            value={status ?? ""}
            onChange={(event) =>
              navigate({ status: event.target.value, page: null })
            }
            className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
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
              </div>
              <div className="flex gap-2">
                {["REPORTED", "ASSIGNED"].includes(report.status) && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAssigning(report);
                      setTechnicianId(report.assignedTechnicianId ?? "");
                    }}
                  >
                    Assign
                  </Button>
                )}
                {report.status === "REPORTED" && (
                  <Button
                    variant="destructive"
                    disabled={reject.isPending}
                    onClick={() => reject.mutate(report.id)}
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
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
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
                  value={technicianId}
                  onChange={(event) => setTechnicianId(event.target.value)}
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
              {techniciansQuery.data?.length === 0 && (
                <p className="mt-3 text-sm text-[#647980]">
                  No technicians are available.
                </p>
              )}
              <div className="mt-6 flex gap-2">
                <Button
                  disabled={!technicianId || assign.isPending}
                  onClick={() => assign.mutate()}
                >
                  Assign
                </Button>
                <Button variant="outline" onClick={() => setAssigning(null)}>
                  Cancel
                </Button>
              </div>
            </div>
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
