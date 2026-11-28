import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function PublicSectionHeading({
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

export function PublicCallToAction({
  eyebrow,
  title,
  description,
  href = "/register",
  label = "Get Started",
}: {
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-7 rounded-[24px] bg-[#147f73] px-7 py-10 text-white sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-[#caeed7] uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-[30px] font-bold tracking-[-0.04em] sm:text-[38px]">
            {title}
          </h2>
          <p className="mt-3 max-w-[550px] text-sm leading-6 text-[#e0f2e6]">
            {description}
          </p>
        </div>
        <Link
          href={href}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#116b60] transition-colors hover:bg-[#edf7f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {label} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function PublicFooter() {
  return (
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
                <Link href="/services" className="hover:text-[#147f73]">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#147f73]">
                  About
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#147f73]">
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
            Contact and support
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 border-t border-[#e2ebe6] px-5 py-6 text-xs text-[#819194] sm:px-8 lg:px-10">
        <span>© 2026 Gridline. All rights reserved.</span>
        <span>Power, clearly communicated.</span>
      </div>
    </footer>
  );
}
