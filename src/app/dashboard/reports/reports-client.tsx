"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { fetchOutageReports } from "@/lib/api-data";
import type { OutageStatus } from "@/lib/types";

const statuses: OutageStatus[] = [
  "REPORTED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
];
const filterSchema = z.object({
  search: z.string().trim().max(100, "Search must be 100 characters or fewer."),
  status: z.union([
    z.enum(statuses as [OutageStatus, ...OutageStatus[]]),
    z.literal(""),
  ]),
});
type FilterValues = z.infer<typeof filterSchema>;
const dateFormatter = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

function ReportsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageValue = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const rawStatus = searchParams.get("status");
  const status = statuses.find((value) => value === rawStatus);
  const search = (searchParams.get("search") ?? "").slice(0, 100);
  const filterForm = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    values: { search, status: status ?? "" },
  });
  const reportsQuery = useQuery({
    queryKey: ["outage-reports", page, search, status],
    queryFn: ({ signal }) =>
      fetchOutageReports(
        { page, limit: 10, search: search || undefined, status },
        signal,
      ),
  });

  function updateFilters(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(`${pathname}${params.size ? `?${params}` : ""}`);
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="reports" />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="My outage reports"
          subtitle="Track the status of the outages you reported"
        />
        <main className="mx-auto max-w-[1200px] px-5 py-8 sm:px-10">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">My reports</h1>
              <p className="mt-1 text-sm text-[#647980]">
                Follow updates from report to resolution.
              </p>
            </div>
            <Link
              href="/dashboard/reports/new"
              className="rounded-xl bg-[#147f73] px-5 py-3 text-sm font-semibold text-white hover:bg-[#106c62]"
            >
              Report an outage
            </Link>
          </div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <form
              className="flex flex-1 gap-2"
              onSubmit={filterForm.handleSubmit(({ search }) =>
                updateFilters({ search, page: null }),
              )}
              noValidate
            >
              <label htmlFor="report-search" className="sr-only">
                Search reports
              </label>
              <input
                id="report-search"
                type="search"
                {...filterForm.register("search")}
                aria-invalid={!!filterForm.formState.errors.search}
                placeholder="Search title or description"
                className="h-11 min-w-0 flex-1 rounded-xl border border-[#dde8e4] bg-white px-4 text-sm outline-none focus:border-[#147f73]"
              />
              {filterForm.formState.errors.search && (
                <span className="text-xs text-[#8d302a]">
                  {filterForm.formState.errors.search.message}
                </span>
              )}
              <Button
                type="submit"
                className="h-11 bg-[#147f73] px-5 text-white hover:bg-[#106c62]"
              >
                Search
              </Button>
            </form>
            <label htmlFor="report-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="report-status"
              {...filterForm.register("status", {
                onChange: (event) =>
                  updateFilters({ status: event.target.value, page: null }),
              })}
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4 text-sm sm:w-48"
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
            className="overflow-hidden rounded-[14px] bg-white"
            aria-label="Outage reports"
          >
            {reportsQuery.isPending && (
              <output className="block space-y-3 p-5">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-lg bg-[#edf3f0]"
                  />
                ))}
              </output>
            )}
            {reportsQuery.isError && (
              <div role="alert" className="p-8 text-center">
                <p>Could not load reports. {reportsQuery.error.message}</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => reportsQuery.refetch()}
                >
                  Try again
                </Button>
              </div>
            )}
            {reportsQuery.data?.reports.length === 0 && (
              <div className="p-10 text-center text-[#647980]">
                No reports match these filters.
              </div>
            )}
            {reportsQuery.data?.reports.map((report) => (
              <Link
                key={report.id}
                href={`/dashboard/reports/${report.id}`}
                className="flex flex-col gap-2 border-b border-[#dde8e4] p-5 transition-colors last:border-0 hover:bg-[#f8fbf9] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h2 className="font-semibold">{report.title}</h2>
                  <p className="mt-1 line-clamp-1 text-sm text-[#647980]">
                    {report.description}
                  </p>
                  <p className="mt-2 text-xs text-[#647980]">
                    {dateFormatter.format(new Date(report.reportedAt))}
                  </p>
                </div>
                <span className="w-fit shrink-0 rounded-full bg-[#e5f3ef] px-3 py-1 text-xs font-semibold text-[#147f73]">
                  {report.status.replaceAll("_", " ")}
                </span>
              </Link>
            ))}
          </section>
          {reportsQuery.data && (
            <nav
              aria-label="Report pages"
              className="mt-5 flex items-center justify-between gap-3 text-sm text-[#647980]"
            >
              <span>
                {reportsQuery.data.meta.total} reports · Page {page} of{" "}
                {Math.max(1, reportsQuery.data.meta.totalPages)}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => updateFilters({ page: String(page - 1) })}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page >= reportsQuery.data.meta.totalPages}
                  onClick={() => updateFilters({ page: String(page + 1) })}
                >
                  Next
                </Button>
              </div>
            </nav>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ReportsClientPage() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading reports…</output>}
    >
      <ReportsContent />
    </Suspense>
  );
}
