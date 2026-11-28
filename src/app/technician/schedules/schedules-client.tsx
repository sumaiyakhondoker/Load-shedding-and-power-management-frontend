"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { fetchAllAreas, fetchSchedules } from "@/lib/api-data";
import type { ScheduleStatus } from "@/lib/types";

const statuses: ScheduleStatus[] = [
  "PUBLISHED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];
const filterSchema = z.object({
  areaId: z.string(),
  status: z.union([
    z.enum(statuses as [ScheduleStatus, ...ScheduleStatus[]]),
    z.literal(""),
  ]),
});
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

function SchedulesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue > 0 && pageValue <= 100000
      ? pageValue
      : 1;
  const areaId = params.get("areaId") ?? "";
  const status = statuses.find((value) => value === params.get("status"));
  const filterForm = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    values: { areaId, status: status ?? "" },
  });
  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const schedulesQuery = useQuery({
    queryKey: ["schedules", "technician", page, areaId, status],
    queryFn: ({ signal }) =>
      fetchSchedules(
        { page, limit: 10, areaId: areaId || undefined, status },
        signal,
      ),
  });
  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Area schedules"
        subtitle="Published power interruption schedules"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <Link
          href="/technician"
          className="text-sm font-semibold text-[#147f73]"
        >
          ← Work queue
        </Link>
        <h1 className="mt-5 text-2xl font-bold">Area schedules</h1>
        <p className="mt-2 text-sm text-[#647980]">
          Read-only schedule information for technicians.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <label className="text-sm">
            Area
            <select
              {...filterForm.register("areaId", {
                onChange: (event) =>
                  navigate({ areaId: event.target.value, page: null }),
              })}
              className="mt-2 block h-11 min-w-48 rounded-xl border border-[#dde8e4] bg-white px-3"
            >
              <option value="">All areas</option>
              {areasQuery.data?.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Status
            <select
              {...filterForm.register("status", {
                onChange: (event) =>
                  navigate({ status: event.target.value, page: null }),
              })}
              className="mt-2 block h-11 min-w-48 rounded-xl border border-[#dde8e4] bg-white px-3"
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
        <section
          aria-label="Area schedules"
          className="mt-6 rounded-[14px] bg-white p-5"
        >
          {schedulesQuery.isPending && (
            <output className="block space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-20 animate-pulse rounded-xl bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {schedulesQuery.isError && (
            <div role="alert">
              Could not load schedules. {schedulesQuery.error.message}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => schedulesQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )}
          {schedulesQuery.data?.schedules.length === 0 && (
            <p className="py-8 text-center text-[#647980]">
              No schedules match these filters.
            </p>
          )}
          {schedulesQuery.data?.schedules.map((schedule) => (
            <article
              key={schedule.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dde8e4] py-4 last:border-0"
            >
              <div>
                <h2 className="font-semibold">{schedule.title}</h2>
                <p className="mt-1 text-sm text-[#647980]">
                  {areasQuery.data?.find((area) => area.id === schedule.areaId)
                    ?.name ?? "Area loading"}{" "}
                  · {dateFormat.format(new Date(schedule.startsAt))} –{" "}
                  {dateFormat.format(new Date(schedule.endsAt))}
                </p>
                {schedule.reason && (
                  <p className="mt-2 text-sm text-[#647980]">
                    {schedule.reason}
                  </p>
                )}
              </div>
              <span className="rounded-full bg-[#e5f3ef] px-3 py-1 text-xs font-semibold text-[#147f73]">
                {schedule.status.replaceAll("_", " ")}
              </span>
            </article>
          ))}
        </section>
        {schedulesQuery.data && (
          <nav
            aria-label="Schedule pages"
            className="mt-4 flex items-center justify-between text-sm"
          >
            <span>
              {schedulesQuery.data.meta.total} schedules · Page {page}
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
                disabled={page >= schedulesQuery.data.meta.totalPages}
                onClick={() => navigate({ page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          </nav>
        )}
      </main>
    </div>
  );
}

export default function TechnicianSchedulesClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading schedules…</output>}
    >
      <SchedulesContent />
    </Suspense>
  );
}
