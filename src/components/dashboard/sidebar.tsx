"use client";

import {
  CalendarDays,
  CircleAlert,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  ReceiptText,
  UserRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useNavigationStore } from "@/lib/navigation-store";
import type { DashboardSection, DashboardSidebarProps } from "@/lib/types";

const navigation = [
  {
    id: "overview",
    label: "Overview",
    href: "/dashboard#overview",
    icon: LayoutDashboard,
  },
  {
    id: "schedules",
    label: "Outage schedules",
    href: "/dashboard/schedules",
    icon: CalendarDays,
  },
  {
    id: "report",
    label: "Report an outage",
    href: "/dashboard/reports/new",
    icon: CircleAlert,
  },
  {
    id: "reports",
    label: "My reports",
    href: "/dashboard/reports",
    icon: ClipboardList,
  },
  {
    id: "bills",
    label: "Electricity Bills",
    href: "/dashboard/bills",
    icon: ReceiptText,
  },
  {
    id: "payments",
    label: "Payment history",
    href: "/dashboard/payments",
    icon: CreditCard,
  },
  {
    id: "profile",
    label: "Profile",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

function sectionFromPath(pathname: string): DashboardSection | null {
  if (pathname === "/dashboard") return "overview";
  if (pathname === "/dashboard/reports/new") return "report";
  if (pathname.startsWith("/dashboard/reports")) return "reports";
  if (pathname.startsWith("/dashboard/schedules")) return "schedules";
  if (pathname.startsWith("/dashboard/bills")) return "bills";
  if (pathname.startsWith("/dashboard/payments")) return "payments";
  if (pathname.startsWith("/dashboard/profile")) return "profile";
  return null;
}

function SidebarForPath({ fallbackItem }: { fallbackItem: DashboardSection }) {
  const pathname = usePathname();
  return (
    <SidebarContent activeItem={sectionFromPath(pathname) ?? fallbackItem} />
  );
}

export function DashboardSidebar({
  activeItem = "overview",
}: DashboardSidebarProps) {
  return (
    <Suspense fallback={<SidebarContent activeItem={activeItem} />}>
      <SidebarForPath fallbackItem={activeItem} />
    </Suspense>
  );
}

function SidebarContent({ activeItem }: { activeItem: DashboardSection }) {
  const menuOpen = useNavigationStore((state) => state.mobileNavigationOpen);
  const toggleMenu = useNavigationStore(
    (state) => state.toggleMobileNavigation,
  );
  const closeMenu = useNavigationStore((state) => state.closeMobileNavigation);

  return (
    <aside className="shrink-0 bg-[#112b32] text-white lg:flex lg:min-h-screen lg:w-[236px] lg:flex-col">
      <div className="flex min-h-[78px] items-center justify-between px-[22px] pt-0 lg:min-h-0 lg:justify-start lg:pt-[24px]">
        <Link
          href="/dashboard#overview"
          className="flex items-center gap-[11px] text-[23px] leading-none font-bold"
        >
          <Image
            src="/figma/gridline-symbol.svg"
            alt=""
            width={30}
            height={30}
          />
          <span>Gridline</span>
        </Link>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="dashboard-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={toggleMenu}
          className="rounded-md p-2 text-[#c5d6d5] transition-colors hover:bg-[#1e4650] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#98bcbb] lg:hidden"
        >
          {menuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      <div
        id="dashboard-navigation"
        className={`${menuOpen ? "block" : "hidden"} pb-4 lg:flex lg:flex-1 lg:flex-col lg:pb-0`}
      >
        <p className="mt-[28px] px-[22px] text-[10px] leading-3 font-semibold tracking-[0.04em] text-[#98bcbb] lg:mt-[51px]">
          CUSTOMER&nbsp; / &nbsp;DHAKA
        </p>
        <nav
          aria-label="Dashboard"
          className="mt-[25px] px-[13px] lg:mt-[31px]"
        >
          <ul className="space-y-[9px]">
            {navigation.map((item) => {
              const isActive = item.id === activeItem;
              const className = `flex h-[43px] w-full items-center gap-[14px] rounded-[14px] px-[14px] text-left text-[14px] leading-none ${
                isActive
                  ? "bg-[#1e4650] font-semibold text-white"
                  : "font-medium text-[#c5d6d5]"
              }`;

              return (
                <li key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={closeMenu}
                      className={className}
                    >
                      <item.icon
                        aria-hidden="true"
                        className={`size-[18px] shrink-0 ${isActive ? "text-white" : "text-[#98bcbb]"}`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <span
                      aria-disabled="true"
                      className={`${className} cursor-not-allowed`}
                    >
                      <item.icon
                        aria-hidden="true"
                        className="size-[18px] shrink-0 text-[#98bcbb]"
                      />
                      <span>{item.label}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
