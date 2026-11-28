import {
  ArrowRight,
  CircleHelp,
  ClipboardList,
  Info,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactMessageForm } from "@/components/public/contact-message-form";
import {
  PublicFooter,
  PublicSectionHeading,
} from "@/components/public/public-page-ui";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Contact and Support | Gridline",
  description:
    "Find the right route for outage reports, account help, and Gridline support information.",
  openGraph: {
    title: "Contact and Support | Gridline",
    description:
      "Find support pathways for electricity outages, account questions, and service information.",
    siteName: "Gridline",
    type: "website",
  },
};

const supportPaths = [
  {
    icon: ClipboardList,
    title: "Report an outage",
    description:
      "For an unexpected power failure, submit a report in your customer workspace so it can be reviewed and tracked.",
    href: "/dashboard/reports/new",
    action: "Start an outage report",
  },
  {
    icon: UserRound,
    title: "Manage your account",
    description:
      "Update your profile details and preferred distribution area in your workspace.",
    href: "/dashboard/profile",
    action: "Open your profile",
  },
  {
    icon: CircleHelp,
    title: "Find an answer",
    description:
      "Read guidance on schedules, restoration updates, electricity bills, and payments.",
    href: "/faq",
    action: "Browse FAQs",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#17303b]">
      <PublicHeader />
      <main>
        <section className="bg-[#f8faf8]">
          <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
            <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
              Contact and support
            </p>
            <h1 className="mt-5 max-w-[800px] text-[45px] leading-[1.07] font-bold tracking-[-0.055em] text-[#112b32] sm:text-[58px]">
              Find the right help for your electricity service.
            </h1>
            <p className="mt-6 max-w-[680px] text-base leading-8 text-[#60747a] sm:text-lg">
              Use the support paths below for outages, account details, and
              common questions. You can also prepare a message to copy for your
              utility provider’s official support channel.
            </p>
          </div>
        </section>

        <section
          className="py-20 sm:py-24"
          aria-labelledby="contact-form-heading"
        >
          <div className="mx-auto grid max-w-[1280px] gap-8 px-5 sm:px-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12 lg:px-10">
            <div>
              <ContactMessageForm />
            </div>
            <aside className="space-y-5">
              <div className="rounded-[20px] border border-[#dce9e3] bg-[#f8faf8] p-6 sm:p-7">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                  <Info className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-lg font-bold">Message delivery</h2>
                <p className="mt-3 text-sm leading-6 text-[#647980]">
                  Gridline does not currently have a contact submission endpoint
                  or a published support address. Copying your message does not
                  send it. Use your utility provider’s official support channel
                  to deliver it.
                </p>
              </div>
              <div className="rounded-[20px] bg-[#112b32] p-6 text-white sm:p-7">
                <ShieldAlert
                  className="size-6 text-[#8fd0aa]"
                  aria-hidden="true"
                />
                <h2 className="mt-5 text-lg font-bold">
                  Electrical emergency?
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#b5cbcd]">
                  If you see exposed wires, fire, or another dangerous fault,
                  contact your electricity provider’s official emergency service
                  immediately.
                </p>
              </div>
            </aside>
          </div>
        </section>

        <section className="bg-[#f8faf8] py-20 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <PublicSectionHeading
              eyebrow="Useful next steps"
              title="Choose the path that fits your question"
              description="Some requests already have a dedicated place in Gridline, where you can act and follow progress."
            />
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {supportPaths.map((path) => (
                <article
                  key={path.title}
                  className="flex flex-col rounded-[18px] border border-[#e2ece6] bg-white p-6 sm:p-7"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                    <path.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-lg font-bold">{path.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#647980]">
                    {path.description}
                  </p>
                  <Link
                    href={path.href}
                    className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold text-[#147f73] hover:underline"
                  >
                    {path.action}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
