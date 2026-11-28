import {
  Activity,
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  House,
  MapPinned,
  Network,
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
  title: "About Gridline | Clearer Electricity Management",
  description:
    "Learn how Gridline connects load shedding schedules, outage reports, restoration updates, and electricity billing for customers and operations teams.",
  openGraph: {
    title: "About Gridline | Clearer Electricity Management",
    description:
      "A connected platform for electricity service information, outage response, and billing.",
    siteName: "Gridline",
    type: "website",
  },
};

const challenges = [
  {
    icon: CalendarDays,
    title: "Unclear schedules",
    description:
      "Planned interruptions are harder to prepare for when area information is difficult to find.",
  },
  {
    icon: BellRing,
    title: "Disconnected reporting",
    description:
      "Unexpected outages need a clear route from the person affected to the team responding.",
  },
  {
    icon: Activity,
    title: "Limited visibility",
    description:
      "Customers need to know what happened after submitting a report, while teams need the context to act.",
  },
];

const process = [
  {
    icon: MapPinned,
    title: "Organize",
    description:
      "Network areas connect service information to the right place.",
  },
  {
    icon: ClipboardList,
    title: "Report",
    description: "Customers submit the details of an unexpected outage.",
  },
  {
    icon: Wrench,
    title: "Respond",
    description: "Administrators review reports and assign technician work.",
  },
  {
    icon: CheckCircle2,
    title: "Update",
    description: "Report statuses show progress through resolution.",
  },
];

const roles = [
  {
    icon: House,
    title: "For customers",
    description:
      "See area schedules, report outages, follow updates, and review electricity bills and payments.",
  },
  {
    icon: Wrench,
    title: "For technicians",
    description:
      "Review assigned tasks and keep the status of field work up to date.",
  },
  {
    icon: UsersRound,
    title: "For administrators",
    description:
      "Coordinate areas, infrastructure, schedules, users, reports, and billing from a dedicated workspace.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#17303b]">
      <PublicHeader />
      <main>
        <section className="bg-[#f8faf8]">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-10 lg:py-28">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
                About Gridline
              </p>
              <h1 className="mt-5 max-w-[700px] text-[45px] leading-[1.07] font-bold tracking-[-0.055em] text-[#112b32] sm:text-[58px]">
                Better power information starts with a clearer connection.
              </h1>
              <p className="mt-6 max-w-[590px] text-base leading-8 text-[#60747a] sm:text-lg">
                Gridline is a load shedding and power management platform that
                brings customers, technicians, and administrators into one
                connected service workflow.
              </p>
              <Link
                href="/services"
                className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#147f73] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#106c62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
              >
                Explore the platform
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <figure className="rounded-[24px] border border-[#dce9e3] bg-white p-6 shadow-[0_20px_50px_rgba(17,43,50,0.07)] sm:p-8">
              <div className="flex items-center justify-between border-b border-[#e8efeb] pb-5">
                <span className="text-sm font-bold">
                  Electricity service, connected
                </span>
                <Zap className="size-5 text-[#147f73]" aria-hidden="true" />
              </div>
              <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="rounded-2xl bg-[#eaf5ef] p-4 text-center">
                  <Network
                    className="mx-auto size-7 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-xs font-bold">The network</p>
                  <p className="mt-1 text-[11px] text-[#647980]">
                    Areas and schedules
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-px w-5 bg-[#a7cfba] sm:w-10"
                />
                <div className="rounded-2xl bg-[#eaf5ef] p-4 text-center">
                  <UsersRound
                    className="mx-auto size-7 text-[#147f73]"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-xs font-bold">The people</p>
                  <p className="mt-1 text-[11px] text-[#647980]">
                    Customers and teams
                  </p>
                </div>
              </div>
              <div
                className="mx-auto my-3 h-8 w-px bg-[#a7cfba]"
                aria-hidden="true"
              />
              <div className="rounded-2xl bg-[#112b32] p-5 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#235149]">
                    <Activity
                      className="size-5 text-[#a4e0b8]"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="text-sm font-bold">
                      A shared view of service
                    </p>
                    <p className="mt-1 text-xs text-[#b5cbcd]">
                      Reports, updates, billing, and payments
                    </p>
                  </div>
                </div>
              </div>
              <figcaption className="mt-5 text-center text-xs text-[#87989b]">
                Illustration of the Gridline service workflow
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <PublicSectionHeading
              eyebrow="Why Gridline exists"
              title="Electricity service needs clear communication"
              description="Power interruptions affect everyday plans. Gridline gives service information and response work a more visible, organized path."
            />
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {challenges.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[18px] border border-[#e2ece6] bg-white p-6 sm:p-7"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                    <item.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#f8faf8] py-20 sm:py-24">
          <div className="mx-auto grid max-w-[1280px] gap-5 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
            <article className="rounded-[20px] border border-[#dce9e3] bg-white p-7 sm:p-9">
              <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
                Our mission
              </p>
              <h2 className="mt-5 text-[28px] leading-[1.18] font-bold tracking-[-0.04em] sm:text-[34px]">
                Make power service information easier to use.
              </h2>
              <p className="mt-5 text-sm leading-7 text-[#647980]">
                Give customers a clear way to see planned interruptions, report
                unexpected failures, and follow what happens next. Give service
                teams a shared place to coordinate that work.
              </p>
            </article>
            <article className="rounded-[20px] bg-[#112b32] p-7 text-white sm:p-9">
              <p className="text-xs font-bold tracking-[0.16em] text-[#8fd0aa] uppercase">
                Our vision
              </p>
              <h2 className="mt-5 text-[28px] leading-[1.18] font-bold tracking-[-0.04em] sm:text-[34px]">
                A more transparent service experience.
              </h2>
              <p className="mt-5 text-sm leading-7 text-[#b5cbcd]">
                Schedules, outage response, restoration progress, and billing
                should feel connected to the people and areas they serve.
              </p>
            </article>
          </div>
        </section>

        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <PublicSectionHeading
              eyebrow="How the platform works"
              title="Information becomes action"
              description="Gridline links the place, the report, the response, and the update so the service journey is easier to follow."
            />
            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {process.map((item, index) => (
                <li
                  key={item.title}
                  className="rounded-[18px] border border-[#e2ece6] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                      <item.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-[#9bb0aa]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-7 text-lg font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {item.description}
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
                One platform, three perspectives
              </p>
              <h2 className="mt-4 text-[32px] leading-[1.15] font-bold tracking-[-0.045em] sm:text-[42px]">
                Everyone sees the work that matters to them.
              </h2>
              <p className="mt-4 text-base leading-7 text-[#b5cbcd]">
                Dedicated workspaces keep day-to-day tasks focused while the
                underlying service information stays connected.
              </p>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {roles.map((role) => (
                <article
                  key={role.title}
                  className="rounded-[18px] border border-white/15 bg-white/[0.05] p-6 sm:p-7"
                >
                  <role.icon
                    className="size-6 text-[#8fd0aa]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-6 text-xl font-bold">{role.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#b5cbcd]">
                    {role.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <PublicCallToAction
          eyebrow="Explore Gridline"
          title="A clearer way to manage power service."
          description="See how the platform connects schedules, outage response, and electricity billing."
          href="/services"
          label="Explore Features"
        />
      </main>
      <PublicFooter />
    </div>
  );
}
