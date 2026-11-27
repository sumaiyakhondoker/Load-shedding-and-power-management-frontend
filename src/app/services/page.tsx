import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Gridline services",
  description:
    "Explore outage schedules, reporting, repair tracking, and verified payment records.",
};
const services = [
  {
    title: "Outage schedules",
    description: "Area-based planned interruption tracking.",
    action: "See schedule flow →",
    href: "/dashboard/schedules",
  },
  {
    title: "Outage reporting",
    description: "Customer reports, technician assignments and repairs.",
    action: "Explore response →",
    href: "/dashboard/reports",
  },
  {
    title: "Service payments",
    description: "Secure Stripe checkout and verified payment records.",
    action: "View payments →",
    href: "/dashboard/payments",
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[1440px] px-6 pt-20 pb-28 sm:px-12 lg:px-[83px] lg:pt-[78px]">
        <h1 className="text-[42px] font-bold tracking-[-0.04em] sm:text-[47px]">
          Your network.
        </h1>
        <p className="mt-6 text-base text-[#647980]">
          One connected experience.
        </p>
        <section
          aria-label="Gridline services"
          className="mt-[80px] grid gap-6 lg:grid-cols-3"
        >
          {services.map((service) => (
            <article
              key={service.title}
              className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6"
            >
              <h2 className="text-[22px] font-bold">{service.title}</h2>
              <p className="mt-10 text-sm text-[#647980]">
                {service.description}
              </p>
              <Link
                href={service.href}
                className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
              >
                {service.action}
              </Link>
            </article>
          ))}
        </section>
      </main>
      <footer className="mx-auto max-w-[1440px] px-6 pb-12 text-xs text-[#647980] sm:px-12 lg:px-[82px]">
        GRIDLINE • Power, clearly communicated.
      </footer>
    </div>
  );
}
