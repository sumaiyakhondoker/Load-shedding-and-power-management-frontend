"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { fetchArea, fetchOutageReport } from "@/lib/api-data";
import type { OutageStatus } from "@/lib/types";

const steps: OutageStatus[] = [
  "REPORTED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
];
const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function ReportDetailsClient() {
  const { id } = useParams<{ id: string }>();
  const reportQuery = useQuery({
    queryKey: ["outage-report", id],
    queryFn: ({ signal }) => fetchOutageReport(id, signal),
  });
  const areaQuery = useQuery({
    queryKey: ["area", reportQuery.data?.areaId],
    queryFn: ({ signal }) => fetchArea(reportQuery.data?.areaId ?? "", signal),
    enabled: !!reportQuery.data?.areaId,
  });
  const report = reportQuery.data;
  const currentStep =
    report?.status === "REJECTED"
      ? 0
      : steps.indexOf(report?.status ?? "REPORTED");

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="reports" />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Outage report details"
          subtitle="Follow the latest update on your report"
        />
        <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-10">
          {reportQuery.isPending && (
            <output className="block space-y-4" aria-label="Loading report">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-xl bg-white"
                />
              ))}
            </output>
          )}
          {reportQuery.isError && (
            <div role="alert" className="rounded-xl bg-white p-8">
              <p>Could not load this report. {reportQuery.error.message}</p>
              <button
                type="button"
                onClick={() => reportQuery.refetch()}
                className="mt-3 font-semibold text-[#147f73]"
              >
                Try again
              </button>
            </div>
          )}
          {report && (
            <>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">{report.title}</h1>
                  <p className="mt-2 text-sm text-[#647980]">
                    Reported {dateFormatter.format(new Date(report.reportedAt))}
                  </p>
                </div>
                <span className="rounded-full bg-[#e5f3ef] px-4 py-2 text-sm font-semibold text-[#147f73]">
                  {report.status.replaceAll("_", " ")}
                </span>
              </div>
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_367px]">
                <section className="rounded-[14px] bg-white p-6">
                  <h2 className="text-xl font-bold">
                    Outage report information
                  </h2>
                  <dl className="mt-7 space-y-6">
                    <div>
                      <dt className="text-xs font-semibold text-[#647980]">
                        Title
                      </dt>
                      <dd className="mt-2 text-lg font-medium">
                        {report.title}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#647980]">
                        Area
                      </dt>
                      <dd className="mt-2">
                        {areaQuery.isPending
                          ? "Loading area…"
                          : areaQuery.isError
                            ? "Area unavailable"
                            : areaQuery.data?.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#647980]">
                        Description
                      </dt>
                      <dd className="mt-2 whitespace-pre-wrap text-sm">
                        {report.description}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#647980]">
                        Priority
                      </dt>
                      <dd className="mt-2 text-sm">{report.priority}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[#647980]">
                        Assignment
                      </dt>
                      <dd className="mt-2 text-sm">
                        {report.assignedTechnicianId
                          ? `Technician assigned${report.assignedAt ? ` on ${dateFormatter.format(new Date(report.assignedAt))}` : ""}`
                          : "Awaiting assignment"}
                      </dd>
                    </div>
                    {report.resolutionNote && (
                      <div>
                        <dt className="text-xs font-semibold text-[#647980]">
                          Resolution note
                        </dt>
                        <dd className="mt-2 whitespace-pre-wrap text-sm">
                          {report.resolutionNote}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>
                <aside className="h-fit rounded-[14px] border border-[#dde8e4] bg-white p-6">
                  <h2 className="text-xl font-bold">Progress timeline</h2>
                  {report.status === "REJECTED" ? (
                    <p className="mt-7 text-sm text-red-700">
                      This report was rejected.
                    </p>
                  ) : (
                    <ol className="mt-7 space-y-7">
                      {steps.map((step, index) => (
                        <li
                          key={step}
                          className={
                            index <= currentStep
                              ? "font-semibold text-[#147f73]"
                              : "text-[#647980]"
                          }
                        >
                          {String(index + 1).padStart(2, "0")}&nbsp;&nbsp;{" "}
                          {step.replaceAll("_", " ")}
                          {step === "ASSIGNED" && report.assignedAt && (
                            <span className="mt-1 block pl-10 text-xs font-normal text-[#647980]">
                              {dateFormatter.format(
                                new Date(report.assignedAt),
                              )}
                            </span>
                          )}
                          {step === "RESOLVED" && report.resolvedAt && (
                            <span className="mt-1 block pl-10 text-xs font-normal text-[#647980]">
                              {dateFormatter.format(
                                new Date(report.resolvedAt),
                              )}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  )}
                </aside>
              </div>
              <Link
                href="/dashboard/reports"
                className="mt-6 inline-block rounded-xl bg-[#147f73] px-6 py-3 text-sm font-semibold text-white hover:bg-[#106c62]"
              >
                Back to reports
              </Link>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
