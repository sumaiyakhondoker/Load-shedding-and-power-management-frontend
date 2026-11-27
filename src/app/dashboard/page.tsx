"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "@/components/auth/session-provider";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { fetchArea, fetchOutageReports, fetchSchedules } from "@/lib/api-data";
import type {
  MetricCardProps,
  OutageStatus,
  ScheduleStatus,
} from "@/lib/types";

function MetricCard({ label, value, note }: MetricCardProps) {
  return (
    <article className="min-h-[128px] rounded-[14px] bg-white px-[18px] pt-[18px] pb-4">
      <p className="text-[13px] leading-4 font-medium text-[#647980]">
        {label}
      </p>
      <p className="mt-[12px] truncate text-[25px] leading-[32px] font-bold text-[#17303b]">
        {value}
      </p>
      <p className="mt-[10px] text-[12px] leading-[17px] font-medium text-[#147f73]">
        {note}
      </p>
    </article>
  );
}

function statusLabel(status: ScheduleStatus | OutageStatus) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function QueryError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[9px] border border-[#f1d3d0] bg-[#fff7f6] px-4 py-3 text-[12px] leading-5 text-[#8d302a]"
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 font-semibold underline underline-offset-2"
      >
        Try again
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useSession();
  const areaId = user?.areaId ?? undefined;
  const areaQuery = useQuery({
    queryKey: ["areas", areaId],
    queryFn: ({ signal }) => {
      if (!areaId) {
        throw new Error("A preferred area is required.");
      }
      return fetchArea(areaId, signal);
    },
    enabled: Boolean(areaId),
  });
  const schedulesQuery = useQuery({
    queryKey: ["schedules", "dashboard", areaId],
    queryFn: ({ signal }) =>
      fetchSchedules({ page: 1, limit: 5, areaId }, signal),
    enabled: Boolean(areaId),
  });
  const reportsQuery = useQuery({
    queryKey: ["outage-reports", "dashboard", user?.id],
    queryFn: ({ signal }) => fetchOutageReports({ page: 1, limit: 3 }, signal),
  });

  const scheduleCount = schedulesQuery.data?.meta.total;
  const reportCount = reportsQuery.data?.meta.total;
  const areaName =
    areaQuery.data?.name ??
    (areaQuery.isError ? "Unavailable" : areaId ? "Loading area…" : "Not set");

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Customer overview"
          subtitle="Your Gridline account"
        />

        <main
          id="overview"
          className="mx-auto w-full max-w-[1108px] px-5 pt-8 pb-10 sm:px-8 lg:px-0 lg:pt-[32px]"
        >
          <h2 className="text-[26px] leading-[31px] font-bold tracking-[-0.02em]">
            Your power overview
          </h2>
          <p className="mt-[6px] text-[13px] leading-5 text-[#647980]">
            Schedule and outage information associated with your account.
          </p>

          <section
            aria-label="Account overview"
            className="mt-[24px] grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,253px))] xl:gap-5"
          >
            <MetricCard
              label="Preferred service area"
              value={areaName}
              note={
                areaId
                  ? areaQuery.isError
                    ? "Area details could not be loaded"
                    : (areaQuery.data?.address ?? "From your account profile")
                  : "Set an area in your account to view schedules"
              }
            />
            <MetricCard
              label="Relevant schedules"
              value={scheduleCount === undefined ? "—" : String(scheduleCount)}
              note="Schedules available to your account"
            />
            <MetricCard
              label="Your outage reports"
              value={reportCount === undefined ? "—" : String(reportCount)}
              note="Reports associated with your account"
            />
          </section>

          <div className="mt-5 grid grid-cols-1 gap-[18px] xl:mt-[34px] xl:grid-cols-[minmax(0,704fr)_minmax(0,386fr)]">
            <section
              id="schedules"
              aria-labelledby="schedules-title"
              className="min-h-[330px] rounded-[14px] bg-white px-5 pt-[23px] pb-6"
            >
              <h3
                id="schedules-title"
                className="text-[18px] leading-[22px] font-bold text-[#17303b]"
              >
                Upcoming schedules
              </h3>
              <p className="mt-[10px] text-[12px] leading-[15px] text-[#647980]">
                {areaQuery.data?.name ??
                  (areaQuery.isError
                    ? "Area information unavailable"
                    : "Your preferred service area")}
              </p>
              {areaQuery.isError && (
                <p role="alert" className="mt-2 text-[11px] text-[#8d302a]">
                  Could not load area details.{" "}
                  <button
                    type="button"
                    onClick={() => void areaQuery.refetch()}
                    className="font-semibold underline underline-offset-2"
                  >
                    Retry
                  </button>
                </p>
              )}
              <div className="mt-[22px] space-y-2">
                {schedulesQuery.isPending && areaId && (
                  <>
                    <output className="sr-only">Loading schedules</output>
                    <div aria-hidden="true" className="space-y-2">
                      {[1, 2].map((item) => (
                        <div
                          key={item}
                          className="h-[54px] animate-pulse rounded-lg bg-[#f1f5f3]"
                        />
                      ))}
                    </div>
                  </>
                )}
                {!areaId && (
                  <p className="rounded-lg border border-dashed border-[#d6e2de] px-4 py-6 text-center text-[12px] leading-5 text-[#647980]">
                    Add a preferred service area to your account to see its
                    schedules.
                  </p>
                )}
                {schedulesQuery.isError && (
                  <QueryError
                    message={schedulesQuery.error.message}
                    onRetry={() => void schedulesQuery.refetch()}
                  />
                )}
                {schedulesQuery.data?.schedules.length === 0 && (
                  <p className="rounded-lg border border-dashed border-[#d6e2de] px-4 py-6 text-center text-[12px] text-[#647980]">
                    No relevant schedules were found for this area.
                  </p>
                )}
                {schedulesQuery.data?.schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-[#dde8e4] px-2 py-2 text-[12px] sm:px-4 xl:grid-cols-[216px_minmax(0,1fr)_auto]"
                  >
                    <span className="truncate text-[13px] leading-5 font-semibold text-[#17303b]">
                      {schedule.title}
                    </span>
                    <span className="col-start-1 row-start-2 text-[11px] leading-4 text-[#647980] xl:col-start-2 xl:row-start-1">
                      {new Intl.DateTimeFormat("en", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(schedule.startsAt))}
                      {" – "}
                      {new Intl.DateTimeFormat("en", {
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(schedule.endsAt))}
                    </span>
                    <span className="col-start-2 row-start-1 text-[11px] font-medium text-[#147f73] xl:col-start-3">
                      {statusLabel(schedule.status)}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/dashboard/schedules"
                className="mt-5 inline-block text-[13px] leading-4 font-semibold text-[#147f73] hover:underline"
              >
                View all schedules
              </Link>
            </section>

            <section
              id="report-outage"
              aria-labelledby="reports-title"
              className="min-h-[330px] rounded-[14px] bg-white px-[23px] pt-[24px] pb-6"
            >
              <h3
                id="reports-title"
                className="text-[17px] leading-[21px] font-bold text-[#17303b]"
              >
                Your latest outage reports
              </h3>
              <div className="mt-5 space-y-2">
                {reportsQuery.isPending && (
                  <>
                    <output className="sr-only">Loading outage reports</output>
                    <div aria-hidden="true" className="space-y-2">
                      {[1, 2].map((item) => (
                        <div
                          key={item}
                          className="h-[48px] animate-pulse rounded-lg bg-[#f1f5f3]"
                        />
                      ))}
                    </div>
                  </>
                )}
                {reportsQuery.isError && (
                  <QueryError
                    message={reportsQuery.error.message}
                    onRetry={() => void reportsQuery.refetch()}
                  />
                )}
                {reportsQuery.data?.reports.length === 0 && (
                  <p className="rounded-lg border border-dashed border-[#d6e2de] px-4 py-6 text-center text-[12px] text-[#647980]">
                    You have not submitted any outage reports.
                  </p>
                )}
                {reportsQuery.data?.reports.map((report) => (
                  <article
                    key={report.id}
                    className="flex items-start justify-between gap-3 border-b border-[#e5edeb] py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12px] leading-5 font-semibold text-[#29464d]">
                        {report.title}
                      </p>
                      <p className="text-[11px] leading-4 text-[#748589]">
                        {new Intl.DateTimeFormat("en", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(report.reportedAt))}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#edf4f1] px-2.5 py-1 text-[10px] leading-4 font-semibold text-[#26705c]">
                      {statusLabel(report.status)}
                    </span>
                  </article>
                ))}
              </div>
              <Button
                type="button"
                disabled
                aria-describedby="reporting-unavailable"
                className="mt-5 h-[42px] rounded-[10px] bg-[#147f73] px-5 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
              >
                Report an outage
              </Button>
              <p
                id="reporting-unavailable"
                className="mt-2 text-[11px] leading-4 text-[#748589]"
              >
                Outage reporting is not available in this frontend yet.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
