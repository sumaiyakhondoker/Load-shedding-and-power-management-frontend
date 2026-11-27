import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Gridline | Power information",
  description:
    "View planned outages, report unexpected power cuts, and track updates with Gridline.",
};

const features = [
  {
    title: "Planned outages",
    description: "See published area load-shedding schedules.",
    action: "Explore schedules →",
    href: "/services",
  },
  {
    title: "Unexpected outages",
    description: "Report and track electricity failures.",
    action: "Report an issue →",
    href: "/dashboard/reports/new",
  },
  {
    title: "Outage reports & payments",
    description: "Review outage reports and payment history.",
    action: "View your reports →",
    href: "/dashboard/reports",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[1440px] px-6 pt-20 pb-28 sm:px-12 lg:px-[83px] lg:pt-[78px]">
        <h1 className="text-[42px] leading-tight font-bold tracking-[-0.04em] sm:text-[47px]">
          Power information.
        </h1>
        <p className="mt-6 text-base text-[#647980]">Without the guesswork.</p>
        <section
          aria-label="Gridline services"
          className="mt-[80px] grid gap-6 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <article
              key={feature.title}
              className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6"
            >
              <h2 className="text-[22px] font-bold">{feature.title}</h2>
              <p className="mt-10 text-sm text-[#647980]">
                {feature.description}
              </p>
              <Link
                href={feature.href}
                className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
              >
                {feature.action}
              </Link>
            </article>
          ))}
        </section>
      </main>
      <footer className="mx-auto max-w-[1440px] px-6 pb-12 text-xs font-medium text-[#647980] sm:px-12 lg:px-[82px]">
        GRIDLINE&nbsp; • &nbsp;Power, clearly communicated.
      </footer>
    </div>
  );
}
