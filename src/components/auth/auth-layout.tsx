import Image from "next/image";
import Link from "next/link";
import type { AuthLayoutProps } from "@/lib/types";

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#f4f7f5] font-sans text-[#17303b] lg:grid lg:grid-cols-[44.583%_1fr]">
      <aside className="relative min-h-[300px] bg-[#112b32] px-7 pt-8 text-white sm:px-12 lg:min-h-screen lg:px-16 lg:pt-[58px]">
        <Link
          href="/"
          className="flex w-fit items-center gap-[13px] text-[25px] font-bold tracking-tight"
        >
          <Image
            src="/figma/gridline-symbol.svg"
            alt=""
            width={30}
            height={30}
          />
          gridline
        </Link>
        <div className="mt-14 lg:absolute lg:top-[272px] lg:left-16 lg:mt-0">
          <h1 className="text-[38px] leading-[1.18] font-bold tracking-[-0.05em] sm:text-[48px]">
            One network.
          </h1>
          <p className="mt-3 text-[35px] leading-[1.2] font-bold tracking-[-0.05em] text-[#d9ed87] sm:mt-[9px] sm:text-[46px]">
            Everyone informed.
          </p>
          <p className="mt-8 text-[16px] text-[#c5d9d7] lg:mt-[60px]">
            Reliable power information starts with a clear view.
          </p>
        </div>
        <p className="mt-10 pb-7 text-xs font-semibold tracking-[0.06em] text-[#9ec4c2] lg:absolute lg:bottom-[65px] lg:left-[66px] lg:m-0 lg:p-0">
          UTILITY OPERATIONS&nbsp; / &nbsp;DHAKA
        </p>
      </aside>

      <section
        className="px-7 pt-14 pb-16 sm:px-12 lg:px-12 lg:pt-[100px]"
        aria-labelledby="auth-title"
      >
        <div className="mx-auto w-full max-w-[532px]">{children}</div>
      </section>
    </main>
  );
}
