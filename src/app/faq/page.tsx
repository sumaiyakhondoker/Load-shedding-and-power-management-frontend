import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileText,
  UserRound,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PublicFooter } from "@/components/public/public-page-ui";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Gridline",
  description:
    "Find answers about Gridline accounts, load shedding schedules, outage reports, restoration updates, electricity bills, and Stripe payments.",
  openGraph: {
    title: "Frequently Asked Questions | Gridline",
    description:
      "Clear answers about power schedules, outage response, billing, and payments in Gridline.",
    siteName: "Gridline",
    type: "website",
  },
};

const categories = [
  {
    id: "accounts",
    icon: UserRound,
    title: "Account and authentication",
    intro: "Getting into your Gridline workspace.",
    questions: [
      {
        question: "How do I create an account?",
        answer:
          "Choose Get Started, enter your name, email, and password, and create a customer account. You can then set your preferred area in your profile.",
      },
      {
        question: "Can I sign in with Google?",
        answer:
          "Google sign-in is available when it has been configured for the deployment. If it is unavailable, use your email and password.",
      },
      {
        question: "Why do I see a different dashboard from another user?",
        answer:
          "Gridline has customer, technician, and administrator workspaces. Your account role determines the pages and actions available to you.",
      },
    ],
  },
  {
    id: "schedules",
    icon: CalendarDays,
    title: "Load shedding schedules",
    intro: "Planning around published interruptions.",
    questions: [
      {
        question: "Where can I find schedules for my area?",
        answer:
          "Sign in and open Outage schedules in your customer workspace. You can choose an area and see relevant published or in-progress schedules.",
      },
      {
        question: "Who creates and updates a schedule?",
        answer:
          "Administrators create schedules for distribution areas and control when they are published or updated. Draft schedules are not shown to customers.",
      },
      {
        question: "What if no schedule appears?",
        answer:
          "There may be no published schedule matching the selected area or filters. An unexpected outage can still happen without a planned schedule.",
      },
    ],
  },
  {
    id: "reports",
    icon: ClipboardList,
    title: "Outage reporting",
    intro: "Making an unexpected outage visible.",
    questions: [
      {
        question: "How do I report an unexpected outage?",
        answer:
          "Sign in as a customer, open Report an outage, choose the affected area, and describe what happened. Your report is then listed in My reports.",
      },
      {
        question: "Can I see reports from other customers?",
        answer:
          "No. Customer report pages show reports submitted by the signed-in customer. Administrators have a separate view for reviewing reports.",
      },
      {
        question: "What happens after I submit a report?",
        answer:
          "An administrator can review the report and assign a technician. You can follow its status and any resolution details in My reports.",
      },
    ],
  },
  {
    id: "restoration",
    icon: Wrench,
    title: "Technician and restoration updates",
    intro: "Following the response to a reported outage.",
    questions: [
      {
        question: "How are technicians assigned?",
        answer:
          "Administrators assign an outage report to a technician. The technician can review their assigned work in a dedicated workspace.",
      },
      {
        question: "What do the report statuses mean?",
        answer:
          "A report can be reported, assigned, in progress, resolved, or rejected. These statuses reflect the latest update recorded by the operations team.",
      },
      {
        question: "Does Gridline promise a restoration time?",
        answer:
          "No. Gridline shows the recorded report status and resolution information when available; it does not guarantee a restoration time.",
      },
    ],
  },
  {
    id: "billing",
    icon: FileText,
    title: "Electricity billing",
    intro: "Understanding charges and payment history.",
    questions: [
      {
        question: "Where do I see my electricity bills?",
        answer:
          "Open Electricity Bills in your customer workspace to see bills, amounts, due dates, and statuses. Select a bill to review its details.",
      },
      {
        question: "Who creates electricity bills?",
        answer:
          "Administrators generate and manage bills. Customers can view their own bills and eligible payment actions.",
      },
      {
        question: "Which bills can I pay online?",
        answer:
          "Online payment is offered for eligible unpaid or overdue bills. Paid or cancelled bills cannot be paid again, and an existing pending payment may need to be resolved first.",
      },
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Stripe payments",
    intro: "Paying securely and checking what happened next.",
    questions: [
      {
        question: "How does online payment work?",
        answer:
          "From an eligible bill, choose Pay Bill. Gridline opens Stripe Checkout for the payment and returns you to a payment status page afterward.",
      },
      {
        question: "Does returning from Checkout mean my bill is paid?",
        answer:
          "No. The payment must be verified before Gridline marks the bill as paid. Check the payment status page or Payment history for the latest result.",
      },
      {
        question: "What if a payment remains pending or Checkout is cancelled?",
        answer:
          "Review Payment history and the bill details. A pending attempt may still be processing; if its Checkout session remains open, the bill page may offer a way to resume it.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-[#17303b]">
      <PublicHeader />
      <main>
        <section className="bg-[#f8faf8]">
          <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
            <p className="text-xs font-bold tracking-[0.16em] text-[#147f73] uppercase">
              Help center
            </p>
            <h1 className="mt-5 max-w-[820px] text-[45px] leading-[1.07] font-bold tracking-[-0.055em] text-[#112b32] sm:text-[58px]">
              Clear answers about your power service.
            </h1>
            <p className="mt-6 max-w-[690px] text-base leading-8 text-[#60747a] sm:text-lg">
              Find practical guidance on your account, load shedding schedules,
              outage response, electricity bills, and payments.
            </p>
            <nav
              aria-label="FAQ categories"
              className="mt-8 flex flex-wrap gap-2"
            >
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`#${category.id}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-[#d6e5dc] bg-white px-4 text-xs font-semibold text-[#52656b] transition-colors hover:border-[#147f73] hover:text-[#147f73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
                >
                  {category.title}
                </Link>
              ))}
            </nav>
          </div>
        </section>

        <div className="mx-auto max-w-[1280px] space-y-4 px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          {categories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-heading`}
              className="scroll-mt-24 rounded-[20px] border border-[#e2ece6] bg-white p-5 sm:p-7 lg:grid lg:grid-cols-[0.38fr_0.62fr] lg:gap-10"
            >
              <div className="pb-5 lg:pb-0">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#147f73]">
                  <category.icon className="size-5" aria-hidden="true" />
                </span>
                <h2
                  id={`${category.id}-heading`}
                  className="mt-5 text-xl font-bold tracking-[-0.03em] sm:text-2xl"
                >
                  {category.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#647980]">
                  {category.intro}
                </p>
              </div>
              <div className="divide-y divide-[#e8efeb] border-t border-[#e8efeb] lg:border-t-0">
                {category.questions.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-left text-sm font-semibold marker:hidden sm:text-base [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="mt-0.5 size-5 shrink-0 text-[#147f73] transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="pb-5 pr-7 text-sm leading-7 text-[#647980]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="bg-[#112b32] px-5 py-16 text-white sm:px-8 lg:px-10">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-[30px] font-bold tracking-[-0.04em] sm:text-[38px]">
                Still looking for guidance?
              </h2>
              <p className="mt-3 max-w-[570px] text-sm leading-6 text-[#b5cbcd]">
                Find the right route for outage reporting, account details, and
                support information.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#116b60] transition-colors hover:bg-[#edf7f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Contact and support
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
