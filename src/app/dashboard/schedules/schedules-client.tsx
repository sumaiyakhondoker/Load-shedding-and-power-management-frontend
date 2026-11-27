"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import type {
  ScheduleDateRange,
  ScheduleFilterStatus,
  ScheduleItem,
} from "@/lib/types";

const schedules: ScheduleItem[] = [
  {
    id: "mirpur-maintenance",
    area: "Mirpur Section 10",
    feeder: "F-101",
    title: "Planned maintenance",
    date: "2026-11-28",
    dateLabel: "28 Nov 2026",
    timeLabel: "2:00–3:00 PM",
    status: "Published",
  },
  {
    id: "uttara-inspection",
    area: "Uttara Sector 4",
    feeder: "F-102",
    title: "Safety inspection",
    date: "2026-11-30",
    dateLabel: "30 Nov 2026",
    timeLabel: "10:00–11:30 AM",
    status: "Published",
  },
  {
    id: "gulshan-interruption",
    area: "Gulshan Section 3",
    feeder: "F-201",
    title: "Scheduled interruption",
    date: "2026-12-02",
    dateLabel: "2 Dec 2026",
    timeLabel: "12:00–1:00 PM",
    status: "In progress",
  },
];

function isWithinDateRange(
  date: string,
  range: ScheduleDateRange,
  today: string,
) {
  if (range === "all") {
    return true;
  }

  const todayTimestamp = Date.parse(`${today}T00:00:00Z`);
  const scheduleTimestamp = Date.parse(`${date}T00:00:00Z`);
  const daysUntil = (scheduleTimestamp - todayTimestamp) / 86_400_000;

  return daysUntil >= 0 && daysUntil <= Number(range);
}

export default function SchedulesPage() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ScheduleDateRange>("7");
  const [status, setStatus] = useState<ScheduleFilterStatus>("all");
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  const visibleSchedules = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return schedules.filter((schedule) => {
      const matchesSearch = [
        schedule.area,
        schedule.feeder,
        schedule.title,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));
      const matchesDate =
        today === null || isWithinDateRange(schedule.date, dateRange, today);
      const matchesStatus = status === "all" || schedule.status === status;

      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [dateRange, search, status, today]);

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="schedules" />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Load-shedding schedules"
          subtitle="Gridline / Dhaka"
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
            <label className="flex h-[46px] min-w-0 flex-1 items-center gap-3 rounded-[10px] border border-[#dde8e4] bg-[#f7faf8] px-4 sm:max-w-[440px]">
              <Search
                aria-hidden="true"
                className="size-[17px] shrink-0 text-[#74888a]"
              />
              <span className="sr-only">Search schedules</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by area, feeder or schedule"
                className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#17303b] outline-none placeholder:text-[#8b9b9b]"
              />
            </label>

            <label className="sr-only" htmlFor="schedule-date-range">
              Date range
            </label>
            <select
              id="schedule-date-range"
              value={dateRange}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (value === "7" || value === "30" || value === "all") {
                  setDateRange(value);
                }
              }}
              className="h-[46px] rounded-[10px] border border-[#dde8e4] bg-white px-4 text-[13px] font-medium text-[#314c52] outline-none focus-visible:border-[#147f73] sm:ml-auto sm:w-[170px]"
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
              value={status}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (
                  value === "all" ||
                  value === "Published" ||
                  value === "In progress"
                ) {
                  setStatus(value);
                }
              }}
              className="h-[46px] rounded-[10px] border border-[#dde8e4] bg-white px-4 text-[13px] font-medium text-[#314c52] outline-none focus-visible:border-[#147f73] sm:w-[160px]"
            >
              <option value="all">All statuses</option>
              <option value="Published">Published</option>
              <option value="In progress">In progress</option>
            </select>
          </section>

          <section
            aria-labelledby="upcoming-schedules-heading"
            className="mt-[27px] min-h-[274px] rounded-[14px] bg-white px-5 pt-[22px] pb-5 sm:px-[23px]"
          >
            <h3
              id="upcoming-schedules-heading"
              className="text-[16px] leading-6 font-bold"
            >
              Upcoming interruptions
            </h3>
            <p className="mt-1 text-[12px] leading-5 text-[#748589]">
              Planned service interruptions in your area. Sample schedules are
              shown for preview.
            </p>

            <div className="mt-[21px] max-w-[660px]">
              {visibleSchedules.length > 0 ? (
                <ul className="space-y-[6px]">
                  {visibleSchedules.map((schedule) => (
                    <li
                      key={schedule.id}
                      className="grid min-h-[49px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[9px] border border-[#e5edeb] px-3 py-2 sm:grid-cols-[216px_minmax(0,1fr)_84px] sm:px-4"
                    >
                      <p className="truncate text-[12px] leading-5 font-semibold text-[#29464d]">
                        {schedule.area}
                      </p>
                      <p className="col-start-1 row-start-2 text-[11px] leading-4 text-[#748589] sm:col-start-2 sm:row-start-1 sm:text-[12px]">
                        {schedule.title} · {schedule.dateLabel} ·{" "}
                        {schedule.timeLabel}
                      </p>
                      <span
                        className={`col-start-2 row-start-1 justify-self-end rounded-full px-2.5 py-1 text-[10px] leading-4 font-semibold whitespace-nowrap sm:col-start-3 ${
                          schedule.status === "Published"
                            ? "bg-[#e9f4ef] text-[#26705c]"
                            : "bg-[#fff4df] text-[#8b641e]"
                        }`}
                      >
                        {schedule.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <output className="block rounded-[9px] border border-dashed border-[#d6e2de] px-4 py-8 text-center text-[13px] text-[#647980]">
                  No schedules match these filters.
                </output>
              )}
            </div>
          </section>

          <aside className="mt-[119px] flex min-h-[99px] flex-col justify-center gap-2 rounded-[14px] border border-[#dce9e4] border-l-[4px] border-l-[#147f73] bg-[#edf4f1] px-5 py-5 sm:px-6">
            <p className="text-[11px] leading-4 font-bold tracking-[0.08em] text-[#314c52] uppercase">
              Mirpur Section 10 / Feeder F-101
            </p>
            <p className="text-[12px] leading-5 text-[#647980]">
              Schedule times are indicative. Follow utility notices for
              confirmed service updates.
            </p>
          </aside>
        </main>
      </div>
    </div>
  );
}
