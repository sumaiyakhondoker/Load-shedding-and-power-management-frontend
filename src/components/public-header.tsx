"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome } from "@/lib/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQs" },
];

export function PublicHeader() {
  const { status, user, restoreSession } = useSession();

  return (
    <header className="bg-white text-[#17303b]">
      <div className="mx-auto flex min-h-[82px] max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-12 lg:px-20">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[22px] font-bold"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#112b32]">
            <Image
              src="/figma/gridline-symbol.svg"
              alt=""
              width={30}
              height={30}
            />
          </span>
          Gridline
        </Link>
        <nav
          aria-label="Public navigation"
          className="order-3 flex w-full flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-[#647980] lg:order-2 lg:w-auto"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-[#147f73]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        {status === "authenticated" && user ? (
          <Link
            href={getRoleHome(user.role)}
            className="order-2 text-sm font-semibold text-[#147f73] lg:order-3"
          >
            Dashboard →
          </Link>
        ) : status === "unauthenticated" ? (
          <Link
            href="/login"
            className="order-2 text-sm font-semibold text-[#147f73] lg:order-3"
          >
            Sign in →
          </Link>
        ) : status === "error" ? (
          <button
            type="button"
            onClick={() => void restoreSession()}
            className="order-2 text-sm font-semibold text-[#147f73] lg:order-3"
          >
            Retry session
          </button>
        ) : (
          <output className="order-2 text-sm text-[#647980] lg:order-3">
            Checking session…
          </output>
        )}
      </div>
    </header>
  );
}
