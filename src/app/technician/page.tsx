"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { fetchAllAreas, fetchOutageReports } from "@/lib/api-data";

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export default function TechnicianPage() {
  const reportsQuery = useQuery({
    queryKey: ["outage-reports", "technician"],
    queryFn: ({ signal }) => fetchOutageReports({ page: 1, limit: 10 }, signal),
  });
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const areaNames = new Map(
    areasQuery.data?.map((area) => [area.id, area.name]) ?? [],
  );

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Technician workspace"
        subtitle="Gridline / TECHNICIAN"
      />
      <main className="mx-auto w-full max-w-[1108px] px-5 pt-8 pb-10 sm:px-8 lg:px-0 lg:pt-[32px]">
        <h2 className="text-[26px] leading-[31px] font-bold tracking-[-0.02em]">
          Assigned outage reports
        </h2>
        <nav className="mt-3 flex gap-4 text-sm font-semibold text-[#147f73]">
          <Link href="/technician/schedules">Area schedules</Link>
          <Link href="/technician/profile">My profile</Link>
        </nav>
        <p className="mt-[6px] text-[13px] leading-5 text-[#647980]">
          Reports returned for your technician account.
        </p>

        {reportsQuery.isPending && (
          <>
            <output className="sr-only">Loading assigned outage reports</output>
            <div aria-hidden="true" className="mt-6 space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[74px] animate-pulse rounded-[14px] bg-white"
                />
              ))}
            </div>
          </>
        )}

        {reportsQuery.isError && (
          <div
            role="alert"
            className="mt-6 rounded-[10px] border border-[#f1d3d0] bg-[#fff7f6] px-4 py-3 text-[13px] leading-5 text-[#8d302a]"
          >
            <p>Could not load assigned reports: {reportsQuery.error.message}</p>
            <button
              type="button"
              onClick={() => void reportsQuery.refetch()}
              className="mt-1 font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {areasQuery.isError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-[#8d302a]"
          >
            <p>Area names could not be loaded: {areasQuery.error.message}</p>
            <button
              type="button"
              onClick={() => void areasQuery.refetch()}
              className="font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {reportsQuery.data?.reports.length === 0 && (
          <p className="mt-6 rounded-[14px] border border-dashed border-[#d6e2de] bg-white px-4 py-10 text-center text-[13px] text-[#647980]">
            No outage reports are currently assigned to you.
          </p>
        )}

        {reportsQuery.data && reportsQuery.data.reports.length > 0 && (
          <>
            <p className="mt-5 text-[12px] text-[#647980]">
              Showing {reportsQuery.data.reports.length} of{" "}
              {reportsQuery.data.meta.total} reports.
            </p>
            <ul className="mt-3 space-y-3">
              {reportsQuery.data.reports.map((report) => (
                <li
                  key={report.id}
                  className="flex flex-col justify-between gap-3 rounded-[14px] bg-white px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-semibold text-[#17303b]">
                      {report.title}
                    </h3>
                    <p className="mt-1 text-[12px] leading-5 text-[#647980]">
                      {areaNames.get(report.areaId) ??
                        (areasQuery.isError
                          ? "Area details unavailable"
                          : "Loading area…")}
                      {" · "}
                      Priority: {formatStatus(report.priority)}
                      {" · Reported "}
                      {new Intl.DateTimeFormat("en", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(report.reportedAt))}
                    </p>
                  </div>
                  <span className="w-fit shrink-0 rounded-full bg-[#edf4f1] px-3 py-1 text-[11px] font-semibold text-[#26705c]">
                    {formatStatus(report.status)}
                  </span>
                  <Link
                    href={`/technician/reports/${report.id}`}
                    className="text-sm font-semibold text-[#147f73] hover:underline"
                  >
                    Open report →
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
