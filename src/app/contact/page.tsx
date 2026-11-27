import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Contact and support | Gridline",
  description:
    "Find the right route for outage reporting, account changes, and safety information.",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[1440px] px-6 pt-20 pb-28 sm:px-12 lg:px-[83px] lg:pt-[78px]">
        <h1 className="text-[42px] font-bold tracking-[-0.04em] sm:text-[47px]">
          Questions about power?
        </h1>
        <p className="mt-6 text-base text-[#647980]">
          Find the right place for outage reports and service requests.
        </p>
        <section
          aria-label="Support options"
          className="mt-[80px] grid gap-6 lg:grid-cols-3"
        >
          <article className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6">
            <h2 className="text-[22px] font-bold">Report an outage</h2>
            <p className="mt-10 text-sm text-[#647980]">
              Start with your area and description.
            </p>
            <Link
              href="/dashboard/reports/new"
              className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
            >
              Start report →
            </Link>
          </article>
          <article className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6">
            <h2 className="text-[22px] font-bold">Account support</h2>
            <p className="mt-10 text-sm text-[#647980]">
              Update your profile details or preferred area.
            </p>
            <Link
              href="/dashboard/profile"
              className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
            >
              Manage your profile →
            </Link>
          </article>
          <article className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6">
            <h2 className="text-[22px] font-bold">Safety information</h2>
            <p className="mt-10 text-sm text-[#647980]">
              For dangerous electrical faults, use your utility provider’s
              official emergency channel.
            </p>
            <Link
              href="/faq"
              className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
            >
              Read guidance →
            </Link>
          </article>
        </section>
      </main>
      <footer className="mx-auto max-w-[1440px] px-6 pb-12 text-xs text-[#647980] sm:px-12 lg:px-[82px]">
        GRIDLINE • Power, clearly communicated.
      </footer>
    </div>
  );
}
