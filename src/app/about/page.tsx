import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "About Gridline",
  description:
    "How Gridline brings clarity to power schedules, outage reports, and repairs.",
};
const cards = [
  {
    title: "Customer-first",
    description: "Clear timelines and local information.",
    action: "How it works →",
    href: "/services",
  },
  {
    title: "Operational trust",
    description: "Verified incidents and restoration records.",
    action: "Our approach →",
    href: "/faq",
  },
  {
    title: "Accountable changes",
    description: "Actions are tracked and auditable.",
    action: "Explore the system →",
    href: "/services",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[1440px] px-6 pt-20 pb-28 sm:px-12 lg:px-[83px] lg:pt-[78px]">
        <h1 className="text-[42px] font-bold tracking-[-0.04em] sm:text-[47px]">
          Built for clarity.
        </h1>
        <p className="mt-6 text-base text-[#647980]">
          Designed around people and the grid.
        </p>
        <section
          aria-label="About Gridline"
          className="mt-[80px] grid gap-6 lg:grid-cols-3"
        >
          {cards.map((card) => (
            <article
              key={card.title}
              className="flex min-h-[260px] flex-col rounded-[13px] bg-white p-6"
            >
              <h2 className="text-[22px] font-bold">{card.title}</h2>
              <p className="mt-10 text-sm text-[#647980]">{card.description}</p>
              <Link
                href={card.href}
                className="mt-auto text-[13px] font-semibold text-[#147f73] hover:underline"
              >
                {card.action}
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
