import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import type { MetricCardProps, ScheduleRowProps } from "@/lib/types";

function MetricCard({ label, value, note }: MetricCardProps) {
  return (
    <article className="h-[128px] rounded-[14px] bg-white px-[18px] pt-[18px]">
      <p className="text-[13px] leading-4 font-medium text-[#647980]">
        {label}
      </p>
      <p className="mt-[12px] text-[31px] leading-[38px] font-bold text-[#17303b]">
        {value}
      </p>
      <p className="mt-[14px] text-[12px] leading-[14px] font-medium text-[#147f73]">
        {note}
      </p>
    </article>
  );
}

function ScheduleRow({ title, detail, status }: ScheduleRowProps) {
  return (
    <div className="grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-[#dde8e4] px-4 py-2 text-[12px] xl:h-[49px] xl:min-h-0 xl:grid-cols-[216px_minmax(0,1fr)_84px] xl:items-center xl:gap-0 xl:py-0">
      <span className="col-start-1 row-start-1 text-[13px] leading-5 font-semibold text-[#17303b]">
        {title}
      </span>
      <span className="col-start-1 row-start-2 text-[12px] leading-4 text-[#647980] xl:col-start-2 xl:row-start-1">
        {detail}
      </span>
      <span className="col-start-2 row-start-1 text-[12px] leading-4 font-medium text-[#147f73] xl:col-start-3">
        {status}
      </span>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Customer overview"
          subtitle="Your area · Live schedule view"
        />

        <main
          id="overview"
          className="mx-auto w-full max-w-[1108px] px-5 pt-8 pb-10 sm:px-8 lg:px-0 lg:pt-[32px]"
        >
          <h2 className="text-[26px] leading-[31px] font-bold tracking-[-0.02em]">
            Your power overview
          </h2>
          <p className="mt-[6px] text-[13px] leading-4 text-[#647980]">
            Latest supply information for Mirpur Section 10
          </p>

          <section
            aria-label="Power status"
            className="mt-[24px] grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(3,253px)] xl:gap-5"
          >
            <MetricCard
              label="Network status"
              value="Stable"
              note="No active outage"
            />
            <MetricCard
              label="Next planned outage"
              value="02:00 PM"
              note="Tomorrow · F-101"
            />
            <MetricCard
              label="Payment status"
              value="—"
              note="When available"
            />
          </section>

          <div className="mt-5 grid grid-cols-1 gap-[18px] xl:mt-[34px] xl:grid-cols-[minmax(0,704fr)_minmax(0,386fr)]">
            <section
              id="schedules"
              aria-labelledby="schedules-title"
              className="relative min-h-[330px] rounded-[14px] bg-white px-5 pt-[23px] pb-[62px]"
            >
              <h3
                id="schedules-title"
                className="text-[18px] leading-[22px] font-bold text-[#17303b]"
              >
                Upcoming schedules
              </h3>
              <p className="mt-[10px] text-[12px] leading-[15px] text-[#647980]">
                Your area · Mirpur Section 10
              </p>
              <div className="mt-[30px] space-y-[9px]">
                <ScheduleRow
                  title="F-101 maintenance"
                  detail="25 Nov / 14:00–15:00"
                  status="Published"
                />
                <ScheduleRow
                  title="Feeder inspection"
                  detail="28 Nov / 10:00–11:00"
                  status="Draft"
                />
              </div>
              <Link
                href="/dashboard/schedules"
                className="absolute bottom-[22px] left-6 text-[13px] leading-4 font-semibold text-[#147f73] hover:underline"
              >
                View all schedules
              </Link>
            </section>

            <section
              id="report-outage"
              aria-labelledby="quick-actions-title"
              className="min-h-[330px] rounded-[14px] bg-white px-[23px] pt-[24px] pb-6"
            >
              <h3
                id="quick-actions-title"
                className="text-[17px] leading-[21px] font-bold text-[#17303b]"
              >
                What would you like to do?
              </h3>
              <p className="mt-[42px] text-[13px] leading-4 text-[#647980]">
                Unexpected power cut?
              </p>
              <Button
                type="button"
                className="mt-[17px] h-[46px] w-[195px] rounded-[11px] bg-[#147f73] px-[23px] text-[14px] font-semibold text-white hover:bg-[#106c62]"
              >
                Report an outage
              </Button>
              <p
                id="payments"
                className="mt-[48px] text-[13px] leading-4 text-[#647980]"
              >
                Payment history
              </p>
              <Link
                href="/dashboard#payments"
                className="mt-[19px] inline-block text-[13px] leading-4 font-semibold text-[#147f73] hover:underline"
              >
                View payments
              </Link>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
