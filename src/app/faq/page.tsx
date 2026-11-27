import type { Metadata } from "next";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Frequently asked questions | Gridline",
  description:
    "Answers about planned outages, outage reporting, and payment verification.",
};
const questions = [
  {
    question: "How are area load-shedding schedules managed?",
    answer:
      "Admins publish schedules for an area and time window. You can view published schedules in your workspace.",
  },
  {
    question: "What happens after I report an outage?",
    answer:
      "An admin reviews your report and assigns a technician for repairs. You can track progress in My reports.",
  },
  {
    question: "How is my payment verified?",
    answer:
      "Stripe webhooks verify payment. A checkout redirect alone does not confirm payment.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[1440px] px-6 pt-20 pb-28 sm:px-12 lg:px-[86px]">
        <h1 className="text-[38px] font-bold tracking-[-0.04em] sm:text-[40px]">
          Frequently asked questions
        </h1>
        <p className="mt-5 text-[15px] text-[#647980]">
          Answers about area schedules, reports and service payments.
        </p>
        <section aria-label="Questions and answers" className="mt-16 space-y-5">
          {questions.map((item) => (
            <article
              key={item.question}
              className="rounded-[14px] bg-white p-6"
            >
              <h2 className="text-lg font-semibold">{item.question}</h2>
              <p className="mt-5 text-sm text-[#647980]">{item.answer}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
