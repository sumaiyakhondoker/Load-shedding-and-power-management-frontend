"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "@/components/auth/session-provider";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { getRoleHome } from "@/lib/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQs" },
];

export function PublicHeader({
  dashboardHref,
}: {
  dashboardHref?: string;
} = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { status, user, restoreSession } = useSession();
  const dashboardDestination =
    dashboardHref ??
    (status === "authenticated" && user ? getRoleHome(user.role) : null);

  const actions = dashboardDestination ? (
    <Link
      href={dashboardDestination}
      onClick={() => setMenuOpen(false)}
      className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#147f73] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#106c62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
    >
      Dashboard
    </Link>
  ) : status === "unauthenticated" ? (
    <>
      <Link
        href="/login"
        onClick={() => setMenuOpen(false)}
        className="inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-[#17303b] transition-colors hover:bg-[#edf5f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
      >
        Sign In
      </Link>
      <Link
        href="/register"
        onClick={() => setMenuOpen(false)}
        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#147f73] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#106c62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
      >
        Get Started
      </Link>
    </>
  ) : status === "error" ? (
    <Button
      type="button"
      variant="outline"
      onClick={() => void restoreSession()}
      className="h-10 rounded-xl border-[#cbded6] px-4 text-[#147f73]"
    >
      Retry session
    </Button>
  ) : (
    <output className="inline-flex min-h-10 items-center gap-2 px-3 text-sm text-[#647980]">
      <LoadingIcon className="size-5 text-[#147f73]" />
      Checking session…
    </output>
  );

  return (
    <header className="relative z-30 border-b border-[#e6eeea] bg-white text-[#17303b]">
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          aria-label="Gridline home"
          className="inline-flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-[-0.04em]"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#112b32]">
            <Image
              src="/figma/gridline-symbol.svg"
              alt=""
              width={29}
              height={29}
            />
          </span>
          Gridline
        </Link>
        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-[#52656b] transition-colors hover:text-[#147f73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{actions}</div>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-controls="public-mobile-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
          className="size-10 rounded-xl border-[#d9e6df] text-[#17303b] lg:hidden"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>
      {menuOpen && (
        <div
          id="public-mobile-navigation"
          className="border-t border-[#e6eeea] bg-white px-5 pb-6 sm:px-8 lg:hidden"
        >
          <nav aria-label="Mobile navigation">
            <ul className="py-3">
              {links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-2 py-3 text-sm font-medium text-[#52656b] hover:bg-[#f4f7f5] hover:text-[#147f73]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap gap-2 border-t border-[#e6eeea] pt-4">
            {actions}
          </div>
        </div>
      )}
    </header>
  );
}
