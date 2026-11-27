import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQs" },
];

export function PublicHeader() {
  return (
    <header className="bg-white text-[#17303b]">
      <div className="mx-auto flex min-h-[82px] max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-12 lg:px-20">
        <Link href="/" className="text-[22px] font-bold">
          GRIDLINE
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
        <Link
          href="/login"
          className="order-2 text-sm font-semibold text-[#147f73] lg:order-3"
        >
          Sign in →
        </Link>
      </div>
    </header>
  );
}
