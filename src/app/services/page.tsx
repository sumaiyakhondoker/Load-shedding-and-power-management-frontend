import {
  Activity,
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  House,
  MapPinned,
  Network,
  ShieldCheck,
  UsersRound,
  Wrench,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  PublicCallToAction,
  PublicFooter,
  PublicSectionHeading,
} from "@/components/public/public-page-ui";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Features | Gridline",
  description:
    "Explore Gridline's load shedding schedules, outage reporting, technician coordination, electricity billing, and secure payments.",
  openGraph: {
    title: "Features | Gridline",
    description:
      "See how Gridline connects customers, technicians, and administrators around electricity services.",
    siteName: "Gridline",
    type: "website",
  },
};

const features = [
  {
    icon: CalendarDays,
    title: "Load shedding schedules",
    description:
      "Published, area-based schedules help customers plan for expected interruptions.",
    detail: "Plan ahead",
  },
  {
    icon: BellRing,
    title: "Unexpected outage reporting",
    description:
      "Customers can report an unplanned power failure with its area and details.",
    detail: "Make the issue visible",
  },
  {
    icon: Wrench,
    title: "Technician assignment",
    description:
      "Administrators can assign reports to technicians for investigation and repair.",
    detail: "Connect the right team",
  },
  {
    icon: Activity,
    title: "Restoration tracking",
    description:
      "Report statuses show progress from submission through resolution.",
    detail: "Follow the response",
  },
  {
    icon: FileText,
    title: "Electricity billing",
    description:
      "Customers can review bills, charges, due dates, and payment history.",
    detail: "Understand every bill",
  },
  {
    icon: ShieldCheck,
    title: "Secure Stripe payments",
    description:
      "Stripe Checkout handles payments while Gridline displays verified payment status.",
    detail: "Pay with confidence",
  },
  {
    icon: UsersRound,
    title: "Role-based dashboards",
    description:
      "Customers, technicians, and administrators each have a workspace for their responsibilities.",
    detail: "See what matters",
  },
  {
    icon: MapPinned,
    title: "Distribution area management",
    description:
      "Administrators manage the network areas that connect schedules, reports, and service information.",
    detail: "Organize the network",
  },
];

const workflow = [
  {
    number: "01",
    title: "Choose your area",
    description:
      "A customer profile connects service information to the right distribution area.",
  },
  {
    number: "02",
    title: "Stay informed",
    description:
      "Review published schedules and submit a report when an outage is unexpected.",
  },
  {
    number: "03",
    title: "Follow the work",
    description:
      "Administrators review reports, technicians update progress, and customers see the latest status.",
  },
  {
    number: "04",
    title: "Manage service",
    description:
      "Review electricity bills and complete eligible payments through secure Checkout.",
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#17303b]">
      <PublicHeader />
      <main>
        <section className="bg-[#f8faf8]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-10 lg:py-28">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
                Gridline features
              </p>
              <h1 className="mt-5 max-w-[650px] text-[45px] leading-[1.07] font-bold tracking-[-0.055em] text-[#112b32] sm:text-[58px]">
                A connected view of your electricity service.
              </h1>
              <p className="mt-6 max-w-[570px] text-base leading-8 text-[#60747a] sm:text-lg">
                From planned load shedding to unexpected outages and monthly
                bills, Gridline keeps the people, information, and actions in
                one place.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#147f73] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#106c62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
                >
                  Get Started
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="#workflow"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#cadbd2] bg-white px-6 text-sm font-semibold text-[#17303b] hover:border-[#147f73] hover:text-[#147f73]"
                >
                  See how it works
                </Link>
              </div>
            </div>
            <div
              aria-label="Electricity network workflow illustration"
              role="img"
              className="rounded-[24px] border border-[#dce9e3] bg-white p-5 shadow-[0_20px_50px_rgba(17,43,50,0.07)] sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-[#e8efeb] pb-5">
                <span className="text-sm font-bold">
                  A clearer service journey
                </span>
                <Zap className="size-5 text-[#147f73]" aria-hidden="true" />
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#eaf5ef] p-5">
                  <Network
                    className="size-6 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-5 text-sm font-bold">Distribution network</p>
                  <p className="mt-1 text-xs leading-5 text-[#647980]">
                    Areas and infrastructure
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f5f8f5] p-5">
                  <CalendarDays
                    className="size-6 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-5 text-sm font-bold">Scheduled service</p>
                  <p className="mt-1 text-xs leading-5 text-[#647980]">
                    Published time windows
                  </p>
                </div>
                <div className="rounded-2xl bg-[#f5f8f5] p-5">
                  <ClipboardList
                    className="size-6 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-5 text-sm font-bold">Outage response</p>
                  <p className="mt-1 text-xs leading-5 text-[#647980]">
                    Reports and assignments
                  </p>
                </div>
                <div className="rounded-2xl bg-[#eaf5ef] p-5">
                  <CreditCard
                    className="size-6 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-5 text-sm font-bold">Electricity billing</p>
                  <p className="mt-1 text-xs leading-5 text-[#647980]">
                    Bills and verified payments
                  </p>
                </div>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs font-medium text-[#647980]">
                <CheckCircle2
                  className="size-4 text-[#147f73]"
                  aria-hidden="true"
                />
                One platform for the complete service cycle
              </p>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-24" aria-labelledby="features-heading">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div id="features-heading">
              <PublicSectionHeading
                eyebrow="Platform capabilities"
                title="Useful tools, connected by design"
                description="Every feature serves a real task in Gridline’s customer, technician, or administrator workspace."
              />
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <article
                  key={feature.title}
                  className="flex flex-col rounded-[18px] border border-[#e2ece6] bg-white p-6"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                    <feature.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-base font-bold tracking-[-0.025em]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {feature.description}
                  </p>
                  <p className="mt-auto pt-7 text-xs font-semibold text-[#147f73]">
                    {feature.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="workflow"
          className="scroll-mt-20 bg-[#f8faf8] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <PublicSectionHeading
              eyebrow="How Gridline works"
              title="From a local update to a clear next step"
              description="Gridline keeps the service journey understandable for the people who use it and the teams who manage it."
            />
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map((step) => (
                <li
                  key={step.number}
                  className="border-t border-[#cbded4] pt-6"
                >
                  <span className="text-sm font-bold text-[#147f73]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[#112b32] py-20 text-white sm:py-24">
          <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-10">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#8fd0aa] uppercase">
                Built around responsibility
              </p>
              <h2 className="mt-4 text-[32px] leading-[1.15] font-bold tracking-[-0.045em] sm:text-[42px]">
                The right view for every role.
              </h2>
              <p className="mt-4 max-w-md text-base leading-7 text-[#b5cbcd]">
                Customers see their service. Technicians see assigned work.
                Administrators coordinate the network and its response.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: House, title: "Customer", note: "Stay informed" },
                {
                  icon: Wrench,
                  title: "Technician",
                  note: "Move work forward",
                },
                {
                  icon: UsersRound,
                  title: "Administrator",
                  note: "Coordinate service",
                },
              ].map((role) => (
                <div
                  key={role.title}
                  className="rounded-[16px] border border-white/15 bg-white/[0.05] p-5"
                >
                  <role.icon
                    className="size-6 text-[#8fd0aa]"
                    aria-hidden="true"
                  />
                  <p className="mt-7 text-sm font-bold">{role.title}</p>
                  <p className="mt-2 text-xs leading-5 text-[#b5cbcd]">
                    {role.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <PublicCallToAction
          eyebrow="Start with your area"
          title="Know more about your power service."
          description="Create a customer account to see schedules, report outages, and manage your electricity bills."
        />
      </main>
      <PublicFooter />
    </div>
  );
}
