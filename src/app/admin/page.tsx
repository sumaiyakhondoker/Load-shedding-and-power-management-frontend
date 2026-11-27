"use client";

import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { fetchAdminDashboardStats } from "@/lib/api-data";

const statisticLabels = [
  ["totalUsers", "Total users"],
  ["totalZones", "Distribution zones"],
  ["totalSchedules", "Schedules"],
  ["totalReports", "Outage reports"],
  ["openReports", "Open outage reports"],
  ["resolvedReports", "Resolved outage reports"],
] as const;

export default function AdminPage() {
  const statsQuery = useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: ({ signal }) => fetchAdminDashboardStats(signal),
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader title="Admin overview" subtitle="Gridline / ADMIN" />
      <main className="mx-auto w-full max-w-[1108px] px-5 pt-8 pb-10 sm:px-8 lg:px-0 lg:pt-[32px]">
        <h2 className="text-[26px] leading-[31px] font-bold tracking-[-0.02em]">
          Administration
        </h2>
        <p className="mt-[6px] text-[13px] leading-5 text-[#647980]">
          Counts provided by the administration dashboard service.
        </p>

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
              {statisticLabels.map(([key, label]) => (
                <article
                  key={key}
                  className="min-h-[128px] rounded-[14px] bg-white px-[18px] pt-[18px] pb-4"
                >
                  <h3 className="text-[13px] leading-4 font-medium text-[#647980]">
                    {label}
                  </h3>
                  <p className="mt-[12px] text-[31px] leading-[38px] font-bold text-[#17303b]">
                    {statsQuery.data[key]}
                  </p>
                </article>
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
      </main>
    </div>
  );
}
