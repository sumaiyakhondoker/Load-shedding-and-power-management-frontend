"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { fetchAllAreas, fetchSchedules } from "@/lib/api-data";
import type { Schedule, ScheduleStatus } from "@/lib/types";

const scheduleStatuses: ScheduleStatus[] = [
  "DRAFT",
  "PUBLISHED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];
const scheduleDateRanges = ["7", "30", "all"] as const;
type ScheduleDateRange = (typeof scheduleDateRanges)[number];
const filterSchema = z.object({
  search: z.string().max(100, "Search must be 100 characters or fewer."),
  areaId: z.string(),
  dateRange: z.enum(scheduleDateRanges),
  status: z.union([
    z.enum(scheduleStatuses as [ScheduleStatus, ...ScheduleStatus[]]),
    z.literal(""),
  ]),
});
type FilterValues = z.infer<typeof filterSchema>;

function isScheduleStatus(value: string | null): value is ScheduleStatus {
  return value !== null && scheduleStatuses.some((status) => status === value);
}

function formatStatus(status: ScheduleStatus) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function formatScheduleTime(schedule: Schedule) {
  const date = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(schedule.startsAt));
  const start = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(schedule.startsAt));
  const end = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(schedule.endsAt));

  return `${date} · ${start}–${end}`;
}

function isWithinDateRange(
  date: string,
  range: ScheduleDateRange,
  today: string | null,
) {
  if (range === "all" || today === null) {
    return true;
  }

  const todayTimestamp = Date.parse(`${today}T00:00:00Z`);
  const scheduleTimestamp = Date.parse(
    `${new Date(date).toISOString().slice(0, 10)}T00:00:00Z`,
  );
  const daysUntil = (scheduleTimestamp - todayTimestamp) / 86_400_000;

  return daysUntil >= 0 && daysUntil <= Number(range);
}

function SchedulesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  const pageValue = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue >= 1 && pageValue <= 100000
      ? pageValue
      : 1;
  const rawAreaId = searchParams.get("areaId");
  const areaId =
    rawAreaId && z.uuid().safeParse(rawAreaId).success ? rawAreaId : undefined;
  const statusValue = searchParams.get("status");
  const status = isScheduleStatus(statusValue) ? statusValue : undefined;
  const urlQuery = searchParams.toString();
  const filterForm = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      search: "",
      areaId: areaId ?? "",
      dateRange: "7",
      status: status ?? "",
    },
    mode: "onChange",
  });
  const { setValue } = filterForm;
  useEffect(() => {
    setValue("areaId", areaId ?? "");
    setValue("status", status ?? "");
  }, [areaId, status, setValue]);
  const [search, dateRange] = useWatch({
    control: filterForm.control,
    name: ["search", "dateRange"],
  });

  const areasQuery = useQuery({
    queryKey: ["areas", "all"],
    queryFn: ({ signal }) => fetchAllAreas(signal),
  });
  const schedulesQuery = useQuery({
    queryKey: ["schedules", { page, limit: 10, areaId, status }],
    queryFn: ({ signal }) =>
      fetchSchedules({ page, limit: 10, areaId, status }, signal),
  });

  function updateUrl(updates: {
    page?: number;
    areaId?: string;
    status?: ScheduleStatus;
    clearArea?: boolean;
    clearStatus?: boolean;
  }) {
    const params = new URLSearchParams(urlQuery);
    if (updates.page !== undefined) {
      if (updates.page === 1) {
        params.delete("page");
      } else {
        params.set("page", String(updates.page));
      }
    }
    if (updates.clearArea) {
      params.delete("areaId");
    } else if (updates.areaId) {
      params.set("areaId", updates.areaId);
    }
    if (updates.clearStatus) {
      params.delete("status");
    } else if (updates.status) {
      params.set("status", updates.status);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  const areasById = useMemo(
    () => new Map(areasQuery.data?.map((area) => [area.id, area.name]) ?? []),
    [areasQuery.data],
  );
  const visibleSchedules = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return (schedulesQuery.data?.schedules ?? []).filter((schedule) => {
      const areaName = areasById.get(schedule.areaId) ?? "";
      const matchesSearch = [
        areaName,
        schedule.title,
        schedule.reason ?? "",
      ].some((value) => value.toLowerCase().includes(normalizedSearch));
      return (
        matchesSearch && isWithinDateRange(schedule.startsAt, dateRange, today)
      );
    });
  }, [areasById, dateRange, schedulesQuery.data?.schedules, search, today]);

  const totalPages = schedulesQuery.data?.meta.totalPages ?? 0;
  const hasSelectedAreaOption =
    areaId && !areasQuery.data?.some((area) => area.id === areaId);

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="schedules" />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Load-shedding schedules"
          subtitle="Gridline / Your service area"
        />

        <main className="w-full max-w-[1086px] px-5 pt-[34px] pb-10 sm:px-8 lg:ml-[42px] lg:px-0">
          <p className="text-[11px] leading-4 font-semibold tracking-[0.12em] text-[#75878a] uppercase">
            Your electricity service
          </p>
          <h2 className="mt-[12px] text-[28px] leading-[1.2] font-bold tracking-[-0.035em] sm:text-[32px]">
            Power schedules for your area
          </h2>
          <p className="mt-2 max-w-[620px] text-[14px] leading-6 text-[#647980]">
            Check planned interruptions and prepare for upcoming work in your
            service area.
          </p>

          <section
            aria-label="Filter schedules"
            className="mt-[27px] flex flex-col gap-3 rounded-[14px] bg-white p-4 sm:flex-row sm:items-center sm:px-6 sm:py-[15px]"
          >
            <label className="flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-[10px] border border-[#dde8e4] bg-[#f7faf8] px-4 sm:max-w-[350px]">
              <Search
                aria-hidden="true"
                className="size-[17px] shrink-0 text-[#74888a]"
              />
              <span className="sr-only">Search schedules on this page</span>
              <input
                type="search"
                {...filterForm.register("search")}
                aria-invalid={!!filterForm.formState.errors.search}
                placeholder="Search this page by area or title"
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#17303b] outline-none placeholder:text-[#8b9b9b]"
              />
            </label>
            {filterForm.formState.errors.search && (
              <p className="text-xs text-[#8d302a]">
                {filterForm.formState.errors.search.message}
              </p>
            )}

            <label className="sr-only" htmlFor="schedule-area">
              Filter by area
            </label>
            <select
              id="schedule-area"
              {...filterForm.register("areaId", {
                onChange: (event) =>
                  updateUrl({
                    areaId: event.target.value || undefined,
                    clearArea: !event.target.value,
                    page: 1,
                  }),
              })}
              disabled={areasQuery.isPending || areasQuery.isError}
              className="h-[46px] min-w-0 rounded-[10px] border border-[#dde8e4] bg-white px-4 text-[13px] font-medium text-[#314c52] outline-none focus-visible:border-[#147f73] disabled:opacity-60 sm:w-[170px]"
            >
              <option value="">All areas</option>
              {hasSelectedAreaOption && (
                <option value={areaId}>Selected area</option>
              )}
              {areasQuery.data?.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="schedule-date-range">
              Date range
            </label>
            <select
              id="schedule-date-range"
              {...filterForm.register("dateRange")}
              className="h-[46px] rounded-[10px] border border-[#dde8e4] bg-white px-4 text-[13px] font-medium text-[#314c52] outline-none focus-visible:border-[#147f73] sm:w-[155px]"
            >
              <option value="7">Next 7 days</option>
              <option value="30">Next 30 days</option>
              <option value="all">All dates</option>
            </select>

            <label className="sr-only" htmlFor="schedule-status">
              Schedule status
            </label>
            <select
              id="schedule-status"
              {...filterForm.register("status", {
                onChange: (event) => {
                  const value = event.target.value;
                  updateUrl({
                    status: isScheduleStatus(value) ? value : undefined,
                    clearStatus: !isScheduleStatus(value),
                    page: 1,
                  });
                },
              })}
              className="h-[46px] rounded-[10px] border border-[#dde8e4] bg-white px-4 text-[13px] font-medium text-[#314c52] outline-none focus-visible:border-[#147f73] sm:w-[160px]"
            >
              <option value="">All statuses</option>
              {scheduleStatuses.map((scheduleStatus) => (
                <option key={scheduleStatus} value={scheduleStatus}>
                  {formatStatus(scheduleStatus)}
                </option>
              ))}
            </select>
          </section>
          <p className="mt-2 px-1 text-[11px] leading-4 text-[#748589]">
            Search and date range apply only to the currently loaded page. Area,
            status, and page are loaded from the schedule API.
          </p>

          {(areasQuery.isError || schedulesQuery.isError) && (
            <div
              role="alert"
              className="mt-5 flex flex-col gap-2 rounded-[10px] border border-[#f1d3d0] bg-[#fff7f6] px-4 py-3 text-[12px] leading-5 text-[#8d302a] sm:flex-row sm:items-center sm:justify-between"
            >
              <p>
                {schedulesQuery.isError
                  ? `Could not load schedules: ${schedulesQuery.error.message}`
                  : `Could not load area names: ${areasQuery.error?.message ?? "The area request failed."}`}
              </p>
              <button
                type="button"
                onClick={() =>
                  void (schedulesQuery.isError
                    ? schedulesQuery.refetch()
                    : areasQuery.refetch())
                }
                className="shrink-0 font-semibold underline underline-offset-2"
              >
                Retry
              </button>
            </div>
          )}

          <section
            aria-labelledby="upcoming-schedules-heading"
            className="mt-[27px] min-h-[274px] rounded-[14px] bg-white px-5 pt-[22px] pb-5 sm:px-[23px]"
          >
            <h3
              id="upcoming-schedules-heading"
              className="text-[16px] leading-6 font-bold"
            >
              Schedules
            </h3>
            <p className="mt-1 text-[12px] leading-5 text-[#748589]">
              Records returned by the schedules service for your selected
              filters.
            </p>

            <div className="mt-[21px] max-w-[760px]">
              {schedulesQuery.isPending && (
                <>
                  <output className="sr-only">Loading schedules</output>
                  <div aria-hidden="true" className="space-y-2">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="h-[54px] animate-pulse rounded-lg bg-[#f1f5f3]"
                      />
                    ))}
                  </div>
                </>
              )}
              {schedulesQuery.data?.schedules.length === 0 && (
                <output className="block rounded-[9px] border border-dashed border-[#d6e2de] px-4 py-8 text-center text-[13px] text-[#647980]">
                  No schedules were returned for these filters.
                </output>
              )}
              {schedulesQuery.data?.schedules.length !== 0 &&
                visibleSchedules.length === 0 &&
                schedulesQuery.data && (
                  <output className="block rounded-[9px] border border-dashed border-[#d6e2de] px-4 py-8 text-center text-[13px] text-[#647980]">
                    No schedules on this page match your search and date range.
                  </output>
                )}
              {visibleSchedules.length > 0 && (
                <ul className="space-y-[6px]">
                  {visibleSchedules.map((schedule) => (
                    <li
                      key={schedule.id}
                      className="grid min-h-[54px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[9px] border border-[#e5edeb] px-3 py-2 sm:grid-cols-[180px_minmax(0,1fr)_100px] sm:px-4"
                    >
                      <p className="truncate text-[12px] leading-5 font-semibold text-[#29464d]">
                        {areasById.get(schedule.areaId) ??
                          (areasQuery.isError
                            ? "Area name unavailable"
                            : "Loading area…")}
                      </p>
                      <p className="col-start-1 row-start-2 text-[11px] leading-4 text-[#748589] sm:col-start-2 sm:row-start-1 sm:text-[12px]">
                        <span className="font-medium text-[#29464d]">
                          {schedule.title}
                        </span>
                        {" · "}
                        {formatScheduleTime(schedule)}
                        {schedule.reason ? ` · ${schedule.reason}` : ""}
                      </p>
                      <span
                        className={`col-start-2 row-start-1 justify-self-end rounded-full px-2.5 py-1 text-[10px] leading-4 font-semibold whitespace-nowrap sm:col-start-3 ${
                          schedule.status === "PUBLISHED"
                            ? "bg-[#e9f4ef] text-[#26705c]"
                            : schedule.status === "IN_PROGRESS"
                              ? "bg-[#fff4df] text-[#8b641e]"
                              : "bg-[#eef1f0] text-[#526763]"
                        }`}
                      >
                        {formatStatus(schedule.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {schedulesQuery.data && (
              <nav
                aria-label="Schedule pages"
                className="mt-5 flex items-center justify-between border-t border-[#e5edeb] pt-4"
              >
                <button
                  type="button"
                  disabled={page <= 1 || schedulesQuery.isFetching}
                  onClick={() => updateUrl({ page: page - 1 })}
                  className="rounded-lg border border-[#d7e4df] px-3 py-2 text-[12px] font-semibold text-[#314c52] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Previous
                </button>
                <span className="text-[12px] text-[#647980]">
                  Page {schedulesQuery.data.meta.page} of{" "}
                  {Math.max(totalPages, 1)}
                </span>
                <button
                  type="button"
                  disabled={
                    page >= totalPages ||
                    schedulesQuery.isFetching ||
                    totalPages === 0
                  }
                  onClick={() => updateUrl({ page: page + 1 })}
                  className="rounded-lg border border-[#d7e4df] px-3 py-2 text-[12px] font-semibold text-[#314c52] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                </button>
              </nav>
            )}
          </section>

          <aside className="mt-[60px] flex min-h-[99px] flex-col justify-center gap-2 rounded-[14px] border border-[#dce9e4] border-l-[4px] border-l-[#147f73] bg-[#edf4f1] px-5 py-5 sm:px-6">
            <p className="text-[11px] leading-4 font-bold tracking-[0.08em] text-[#314c52] uppercase">
              Schedule information
            </p>
            <p className="text-[12px] leading-5 text-[#647980]">
              Times and statuses shown here come from the schedules returned for
              your account.
            </p>
          </aside>
        </main>
      </div>
    </div>
  );
}

export default function SchedulesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm text-[#647980]">
          <output>Loading schedule filters…</output>
        </main>
      }
    >
      <SchedulesContent />
    </Suspense>
  );
}
