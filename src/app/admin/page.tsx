"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { billingLink } from "@/components/billing/billing-ui";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import {
  fetchAdminDashboardStats,
  fetchOutageReports,
  fetchSchedules,
} from "@/lib/api-data";

const statisticLabels = [
  ["totalUsers", "Total users", "/admin/users"],
  ["totalZones", "Distribution zones", "/admin/infrastructure?resource=zones"],
  ["totalSchedules", "Schedules", "/admin/schedules"],
  ["totalReports", "Outage reports", "/admin/outage-reports"],
  ["openReports", "Open outage reports", "/admin/outage-reports"],
  [
    "resolvedReports",
    "Resolved outage reports",
    "/admin/outage-reports?status=RESOLVED",
  ],
] as const;

export default function AdminPage() {
  const statsQuery = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: ({ signal }) => fetchAdminDashboardStats(signal),
  });
  const reportsQuery = useQuery({
    queryKey: ["outage-reports", "admin", "recent"],
    queryFn: ({ signal }) => fetchOutageReports({ page: 1, limit: 5 }, signal),
  });
  const schedulesQuery = useQuery({
    queryKey: ["schedules", "admin", "recent"],
    queryFn: ({ signal }) => fetchSchedules({ page: 1, limit: 5 }, signal),
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader title="Admin overview" subtitle="Gridline / ADMIN" />
      <main className="mx-auto w-full max-w-[1108px] px-5 pt-8 pb-10 sm:px-8 lg:px-0 lg:pt-[32px]">
        <h2 className="text-[26px] leading-[31px] font-bold tracking-[-0.02em]">
          Administration
        </h2>
        <p className="mt-[6px] text-[13px] leading-5 text-[#647980]">
          Review network activity and manage the next action.
        </p>
        <nav aria-label="Quick actions" className="mt-6 flex flex-wrap gap-2">
          <Link href="/admin/bills/new" className={billingLink}>
            Generate Bill
          </Link>
          {[
            ["Create schedule", "/admin/schedules/new"],
            ["Review pending reports", "/admin/outage-reports?status=REPORTED"],
            ["Assign technicians", "/admin/outage-reports?status=REPORTED"],
            ["Manage infrastructure", "/admin/infrastructure"],
            ["Manage users", "/admin/users"],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="rounded-xl border border-[#d7e4df] bg-white px-4 py-2.5 text-sm font-semibold text-[#147f73] hover:bg-[#edf5f1]"
            >
              {label}
            </Link>
          ))}
        </nav>

        {statsQuery.isPending && (
          <>
            <output className="sr-only">
              Loading administration statistics
            </output>
            <div
              aria-hidden="true"
              className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {statisticLabels.map(([, label]) => (
                <div
                  key={label}
                  className="h-[128px] animate-pulse rounded-[14px] bg-white"
                />
              ))}
            </div>
          </>
        )}

        {statsQuery.isError && (
          <div
            role="alert"
            className="mt-6 rounded-[10px] border border-[#f1d3d0] bg-[#fff7f6] px-4 py-3 text-[13px] leading-5 text-[#8d302a]"
          >
            <p>
              Could not load administration statistics:{" "}
              {statsQuery.error.message}
            </p>
            <button
              type="button"
              onClick={() => void statsQuery.refetch()}
              className="mt-1 font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {statsQuery.data && (
          <>
            <section
              aria-label="Administration statistics"
              className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {statisticLabels.map(([key, label, href]) => (
                <Link
                  key={key}
                  href={href}
                  className="min-h-[128px] rounded-[14px] bg-white px-[18px] pt-[18px] pb-4 transition hover:shadow-md"
                >
                  <h3 className="text-[13px] leading-4 font-medium text-[#647980]">
                    {label}
                  </h3>
                  <p className="mt-[12px] text-[31px] leading-[38px] font-bold text-[#17303b]">
                    {statsQuery.data[key]}
                  </p>
                </Link>
              ))}
            </section>
            <section
              aria-label="Outage report status chart"
              className="mt-6 rounded-[14px] bg-white p-6"
            >
              <h3 className="text-lg font-bold">Outage report status</h3>
              <p className="mt-1 text-sm text-[#647980]">
                Share of all recorded reports
              </p>
              {(
                [
                  ["Open", statsQuery.data.openReports, "bg-[#147f73]"],
                  ["Resolved", statsQuery.data.resolvedReports, "bg-[#d9ed87]"],
                  [
                    "Rejected",
                    Math.max(
                      0,
                      statsQuery.data.totalReports -
                        statsQuery.data.openReports -
                        statsQuery.data.resolvedReports,
                    ),
                    "bg-[#8eafaf]",
                  ],
                ] as const
              ).map(([label, count, color]) => (
                <div
                  key={label}
                  className="mt-5 grid grid-cols-[75px_1fr_40px] items-center gap-3 text-sm"
                >
                  <span>{label}</span>
                  <div className="h-5 overflow-hidden rounded-full bg-[#edf3f0]">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{
                        width: `${statsQuery.data.totalReports ? (count / statsQuery.data.totalReports) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-right font-semibold">{count}</span>
                </div>
              ))}
            </section>
          </>
        )}
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <section
            className="rounded-[14px] bg-white p-6"
            aria-labelledby="recent-reports-title"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 id="recent-reports-title" className="text-lg font-bold">
                Recent outage reports
              </h3>
              <Link
                href="/admin/outage-reports"
                className="text-sm font-semibold text-[#147f73]"
              >
                View all
              </Link>
            </div>
            {reportsQuery.isPending && (
              <output className="mt-5 block text-sm text-[#647980]">
                Loading reports…
              </output>
            )}
            {reportsQuery.isError && (
              <p role="alert" className="mt-5 text-sm text-[#8d302a]">
                Could not load reports.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => void reportsQuery.refetch()}
                >
                  Retry
                </button>
              </p>
            )}
            {reportsQuery.data?.reports.length === 0 && (
              <p className="mt-5 text-sm text-[#647980]">No reports yet.</p>
            )}
            {reportsQuery.data?.reports.map((report) => (
              <Link
                key={report.id}
                href={`/admin/outage-reports?search=${encodeURIComponent(report.title)}`}
                className="flex items-center justify-between gap-3 border-b border-[#edf3f0] py-3 text-sm last:border-0 hover:text-[#147f73]"
              >
                <span className="min-w-0 truncate font-medium">
                  {report.title}
                </span>
                <span className="shrink-0 text-xs text-[#647980]">
                  {report.status.replaceAll("_", " ")}
                </span>
              </Link>
            ))}
          </section>
          <section
            className="rounded-[14px] bg-white p-6"
            aria-labelledby="recent-schedules-title"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 id="recent-schedules-title" className="text-lg font-bold">
                Recent schedules
              </h3>
              <Link
                href="/admin/schedules"
                className="text-sm font-semibold text-[#147f73]"
              >
                View all
              </Link>
            </div>
            {schedulesQuery.isPending && (
              <output className="mt-5 block text-sm text-[#647980]">
                Loading schedules…
              </output>
            )}
            {schedulesQuery.isError && (
              <p role="alert" className="mt-5 text-sm text-[#8d302a]">
                Could not load schedules.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => void schedulesQuery.refetch()}
                >
                  Retry
                </button>
              </p>
            )}
            {schedulesQuery.data?.schedules.length === 0 && (
              <p className="mt-5 text-sm text-[#647980]">No schedules yet.</p>
            )}
            {schedulesQuery.data?.schedules.map((schedule) => (
              <Link
                key={schedule.id}
                href={`/admin/schedules?areaId=${schedule.areaId}`}
                className="flex items-center justify-between gap-3 border-b border-[#edf3f0] py-3 text-sm last:border-0 hover:text-[#147f73]"
              >
                <span className="min-w-0 truncate font-medium">
                  {schedule.title}
                </span>
                <span className="shrink-0 text-xs text-[#647980]">
                  {schedule.status.replaceAll("_", " ")}
                </span>
              </Link>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
