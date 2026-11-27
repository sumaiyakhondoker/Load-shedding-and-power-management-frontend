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
        )}
      </main>
    </div>
  );
}
