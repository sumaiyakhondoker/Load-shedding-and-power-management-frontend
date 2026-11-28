import {
  Activity,
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileText,
  Gauge,
  House,
  MapPinned,
  Network,
  ShieldCheck,
  UsersRound,
  Wrench,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LivePowerStatus } from "@/components/landing/live-power-status";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Gridline | Power Management. Simplified.",
  description:
    "Stay informed about load shedding, report power outages, track restoration, and manage electricity bills with Gridline.",
  openGraph: {
    title: "Gridline | Power Management. Simplified.",
    description:
      "A clearer way to manage outage schedules, power reports, restoration updates, and electricity payments.",
    siteName: "Gridline",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Gridline | Power Management. Simplified.",
    description:
      "Outage schedules, restoration updates, and electricity billing in one place.",
  },
};

const features = [
  {
    icon: CalendarDays,
    title: "Load Shedding Schedules",
    description:
      "Find published schedules for your area and plan around expected interruptions.",
  },
  {
    icon: BellRing,
    title: "Real-Time Outage Reporting",
    description:
      "Tell the operations team when the power goes out unexpectedly.",
  },
  {
    icon: Wrench,
    title: "Technician Assignment",
    description:
      "See when a report is assigned to a technician for investigation.",
  },
  {
    icon: Activity,
    title: "Power Restoration Tracking",
    description:
      "Follow report progress from submission through service restoration.",
  },
  {
    icon: FileText,
    title: "Electricity Billing",
    description:
      "Review your electricity bills, due dates, and payment history together.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Online Payments",
    description:
      "Pay through Stripe Checkout and view the verified payment status.",
  },
];

const steps = [
  {
    title: "Create an account",
    description: "Set up your Gridline profile and choose your area.",
  },
  {
    title: "Stay ahead of outages",
    description: "View schedules or report an unexpected power failure.",
  },
  {
    title: "Follow the response",
    description: "Track technician assignment and restoration updates.",
  },
  {
    title: "Manage your bills",
    description: "Review charges and make secure online payments.",
  },
];

const roles = [
  {
    icon: House,
    title: "Customer",
    description:
      "Stay informed about your area, submit outage reports, and manage bills from one workspace.",
    points: ["Area schedules", "Report tracking", "Bills and payments"],
  },
  {
    icon: Wrench,
    title: "Technician",
    description:
      "See assigned work, review outage details, and keep restoration progress up to date.",
    points: ["Assigned tasks", "Area context", "Status updates"],
  },
  {
    icon: UsersRound,
    title: "Administrator",
    description:
      "Coordinate infrastructure, schedules, reports, user access, and billing in one place.",
    points: ["Operational oversight", "Team coordination", "Billing controls"],
  },
];

const questions = [
  {
    question: "How do I report an unexpected outage?",
    answer:
      "Sign in as a customer, open Report an outage, select your area, and describe what happened. Your report then appears in My reports.",
  },
  {
    question: "Where can I see load shedding schedules?",
    answer:
      "Published schedules are available in your customer workspace. Choose your area to see relevant time windows and updates.",
  },
  {
    question: "Can I track when power will be restored?",
    answer:
      "You can follow your report as it is reviewed, assigned, worked on, and resolved. Restoration updates depend on the operations team’s latest status.",
  },
  {
    question: "How are electricity payments confirmed?",
    answer:
      "Payments are made through Stripe Checkout. Gridline shows a bill as paid after the payment has been verified; returning from Checkout alone does not confirm payment.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-[680px]">
      <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-[32px] leading-[1.15] font-bold tracking-[-0.045em] text-[#17303b] sm:text-[42px]">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-[#60747a]">{description}</p>
    </div>
  );
}

function DashboardPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-[600px]">
      <div className="overflow-hidden rounded-[22px] border border-[#d7e6de] bg-white shadow-[0_24px_60px_rgba(17,43,50,0.10)]">
        <div className="flex items-center justify-between border-b border-[#e7efeb] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#112b32]">
              <Image
                src="/figma/gridline-symbol.svg"
                alt=""
                width={25}
                height={25}
              />
            </span>
            <span className="text-sm font-bold tracking-[-0.03em]">
              Gridline
            </span>
            <span className="ml-2 hidden border-l border-[#dce7e1] pl-3 text-xs text-[#7a8e92] sm:inline">
              Workspace preview
            </span>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3 py-1 text-[11px] font-semibold text-[#147f73]">
            <span className="size-1.5 rounded-full bg-[#147f73]" />
            Preview
          </span>
        </div>
        <div className="grid min-h-[370px] sm:grid-cols-[130px_1fr]">
          <div className="hidden border-r border-[#e7efeb] bg-[#f8faf8] p-4 sm:block">
            <div className="flex items-center gap-2 rounded-lg bg-[#e7f3ed] px-3 py-2.5 text-xs font-semibold text-[#147f73]">
              <Gauge aria-hidden="true" className="size-4" />
              Overview
            </div>
            <div className="mt-4 space-y-4 px-3 text-xs text-[#87989b]">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4" aria-hidden="true" />
                Schedules
              </div>
              <div className="flex items-center gap-2">
                <ClipboardList className="size-4" aria-hidden="true" />
                Reports
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="size-4" aria-hidden="true" />
                Billing
              </div>
            </div>
          </div>
          <div className="bg-[#fcfdfb] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#8b9a9c]">
                  Power network
                </p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.035em] text-[#17303b]">
                  Your area, at a glance
                </h3>
              </div>
              <span className="rounded-lg border border-[#dce9e3] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#647980]">
                Area view
              </span>
            </div>
            <div className="mt-5 rounded-2xl border border-[#e2ece6] bg-white p-4 sm:p-5">
              <p className="text-[11px] font-semibold tracking-[0.11em] text-[#87989b] uppercase">
                Distribution network
              </p>
              <div className="mt-5 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 sm:gap-3">
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#e9f4ed] text-[#147f73]">
                    <Zap className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold text-[#52656b]">
                    Substation
                  </span>
                </div>
                <span aria-hidden="true" className="h-px w-full bg-[#a7cfba]" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#e9f4ed] text-[#147f73]">
                    <Network className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold text-[#52656b]">
                    Feeder
                  </span>
                </div>
                <span aria-hidden="true" className="h-px w-full bg-[#a7cfba]" />
                <div className="flex flex-col items-center gap-2 text-center">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#e9f4ed] text-[#147f73]">
                    <MapPinned className="size-6" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] font-semibold text-[#52656b]">
                    Your area
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#e2ece6] bg-white p-3">
                <CalendarDays
                  className="size-4 text-[#147f73]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xs font-semibold">Schedules</p>
                <p className="mt-1 text-[11px] text-[#8b9a9c]">Plan ahead</p>
              </div>
              <div className="rounded-xl border border-[#e2ece6] bg-white p-3">
                <ClipboardList
                  className="size-4 text-[#147f73]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xs font-semibold">Reports</p>
                <p className="mt-1 text-[11px] text-[#8b9a9c]">
                  Track progress
                </p>
              </div>
              <div className="rounded-xl border border-[#e2ece6] bg-white p-3">
                <CreditCard
                  className="size-4 text-[#147f73]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xs font-semibold">Billing</p>
                <p className="mt-1 text-[11px] text-[#8b9a9c]">Stay on top</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-[#87989b]">
        Illustrative platform preview
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#17303b]">
      <PublicHeader />
      <main>
        <section className="overflow-hidden bg-[#f8faf8]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10 lg:py-28">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#d5e8dd] bg-white px-3 py-1.5 text-xs font-semibold text-[#147f73]">
                <span className="size-1.5 rounded-full bg-[#147f73]" />A clearer
                way to manage electricity
              </p>
              <h1 className="mt-7 max-w-[610px] text-[48px] leading-[1.05] font-bold tracking-[-0.06em] text-[#112b32] sm:text-[62px] lg:text-[68px]">
                Power Management.{" "}
                <span className="text-[#147f73]">Simplified.</span>
              </h1>
              <p className="mt-6 max-w-[530px] text-base leading-8 text-[#60747a] sm:text-lg">
                Stay informed about electricity outages, report power failures,
                follow restoration updates, and manage your electricity bills in
                one reliable place.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#147f73] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#106c62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
                >
                  Get Started{" "}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard/schedules"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#cadbd2] bg-white px-6 text-sm font-semibold text-[#17303b] transition-colors hover:border-[#147f73] hover:text-[#147f73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
                >
                  View Outage Schedules
                </Link>
              </div>
              <p className="mt-7 flex items-center gap-2 text-xs font-medium text-[#788e90]">
                <CheckCircle2
                  className="size-4 text-[#147f73]"
                  aria-hidden="true"
                />
                Built for customers, technicians, and administrators
              </p>
            </div>
            <DashboardPreview />
          </div>
        </section>

        <section id="features" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <SectionHeading
              eyebrow="One connected platform"
              title="Everything you need to stay in control"
              description="Gridline brings the information and actions around your electricity service into a single, easy-to-use workspace."
            />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-[18px] border border-[#e2ece6] bg-white p-6 transition-colors hover:border-[#c3ddcf] sm:p-7"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                    <feature.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold tracking-[-0.025em]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-20 bg-[#f8faf8] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <SectionHeading
              eyebrow="How it works"
              title="From first report to final update"
              description="A simple path through schedules, outages, restoration, and billing."
            />
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative border-t border-[#cbded4] pt-7"
                >
                  <span className="absolute -top-4 left-0 flex size-8 items-center justify-center rounded-full bg-[#147f73] text-xs font-bold text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-base font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#112b32] py-20 text-white sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="max-w-[700px]">
              <p className="text-xs font-bold tracking-[0.16em] text-[#8fd0aa] uppercase">
                Built for every role
              </p>
              <h2 className="mt-4 text-[32px] leading-[1.15] font-bold tracking-[-0.045em] sm:text-[42px]">
                One system. A clearer view for everyone.
              </h2>
              <p className="mt-4 text-base leading-7 text-[#b5cbcd]">
                The right tools and updates for the people who rely on them.
              </p>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {roles.map((role) => (
                <article
                  key={role.title}
                  className="rounded-[18px] border border-white/15 bg-white/[0.05] p-6 sm:p-7"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#235149] text-[#a4e0b8]">
                    <role.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{role.title}</h3>
                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#b5cbcd]">
                    {role.description}
                  </p>
                  <ul className="mt-7 space-y-2.5 border-t border-white/15 pt-5">
                    {role.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-sm text-[#deebe7]"
                      >
                        <CheckCircle2
                          className="size-4 text-[#8fd0aa]"
                          aria-hidden="true"
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="live-status"
          className="scroll-mt-20 bg-[#f8faf8] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <SectionHeading
              eyebrow="Live power status"
              title="A view of the network, grounded in real data"
              description="Public network information comes directly from Gridline. Sign in for protected outage and schedule details for your area."
            />
            <Suspense
              fallback={
                <div className="mt-8 rounded-[20px] border border-[#dce9e3] bg-white px-6 py-7 text-sm text-[#647980]">
                  Loading live public data…
                </div>
              }
            >
              <LivePowerStatus />
            </Suspense>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10">
            <div>
              <SectionHeading
                eyebrow="Frequently asked questions"
                title="Good to know"
                description="Quick answers to the questions people ask most often about electricity services in Gridline."
              />
              <Link
                href="/faq"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#147f73] hover:underline"
              >
                More FAQs <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-3">
              {questions.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-[14px] border border-[#e2ece6] bg-white px-5 sm:px-6"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-semibold marker:hidden sm:text-base [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown
                      className="size-5 shrink-0 text-[#147f73] transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="border-t border-[#edf2ee] pb-5 pt-4 text-sm leading-6 text-[#647980]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-10">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-7 rounded-[24px] bg-[#147f73] px-7 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#caeed7] uppercase">
                Get started with Gridline
              </p>
              <h2 className="mt-3 text-[30px] font-bold tracking-[-0.04em] sm:text-[38px]">
                Stay informed. Stay prepared.
              </h2>
              <p className="mt-3 max-w-[550px] text-sm leading-6 text-[#e0f2e6]">
                Create your account to follow the electricity services that
                matter to you.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#116b60] transition-colors hover:bg-[#edf7f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get Started <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-[#e6eeea] bg-[#f8faf8]">
        <div className="mx-auto grid max-w-[1280px] gap-9 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-[-0.04em]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#112b32]">
                <Image
                  src="/figma/gridline-symbol.svg"
                  alt=""
                  width={25}
                  height={25}
                />
              </span>
              Gridline
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#647980]">
              Clearer information and better coordination for electricity
              services.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-bold">Explore</h2>
            <nav aria-label="Footer navigation" className="mt-4">
              <ul className="space-y-3 text-sm text-[#647980]">
                <li>
                  <Link href="/#features" className="hover:text-[#147f73]">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#147f73]">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-[#147f73]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          <div>
            <h2 className="text-sm font-bold">Support</h2>
            <p className="mt-4 text-sm leading-6 text-[#647980]">
              Need help with your account or an outage?
            </p>
            <Link
              href="/contact"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#147f73] hover:underline"
            >
              Contact and support{" "}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 border-t border-[#e2ebe6] px-5 py-6 text-xs text-[#819194] sm:px-8 lg:px-10">
          <span>© 2026 Gridline. All rights reserved.</span>
          <span>Power, clearly communicated.</span>
        </div>
      </footer>
    </div>
  );
}
