"use client";

import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Network,
  ReceiptText,
  ScrollText,
  Tags,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNavigationStore } from "@/lib/navigation-store";

const adminNavigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "User management", href: "/admin/users", icon: UsersRound },
  {
    label: "Outage reports",
    href: "/admin/outage-reports",
    icon: ClipboardList,
  },
  {
    label: "Load shedding schedules",
    href: "/admin/schedules",
    icon: CalendarDays,
  },
  { label: "Infrastructure", href: "/admin/infrastructure", icon: Network },
  { label: "Audit logs", href: "/admin/audit-logs", icon: ScrollText },
  { label: "Electricity Bills", href: "/admin/bills", icon: ReceiptText },
  { label: "Electricity Tariffs", href: "/admin/tariffs", icon: Tags },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
] as const;

const technicianNavigation = [
  { label: "Assigned tasks", href: "/technician", icon: ClipboardList },
  {
    label: "Area schedules",
    href: "/technician/schedules",
    icon: CalendarDays,
  },
  { label: "My profile", href: "/technician/profile", icon: UserRound },
] as const;

export function WorkspaceSidebar({
  workspace,
}: {
  workspace: "admin" | "technician";
}) {
  const pathname = usePathname();
  const open = useNavigationStore((state) => state.mobileNavigationOpen);
  const toggleMenu = useNavigationStore(
    (state) => state.toggleMobileNavigation,
  );
  const closeMenu = useNavigationStore((state) => state.closeMobileNavigation);
  const navigation =
    workspace === "admin" ? adminNavigation : technicianNavigation;

  return (
    <aside className="shrink-0 bg-[#112b32] text-white lg:flex lg:min-h-screen lg:w-[252px] lg:flex-col">
      <div className="flex min-h-[78px] items-center justify-between px-5 lg:pt-5">
        <Link
          href={workspace === "admin" ? "/admin" : "/technician"}
          onClick={closeMenu}
          className="flex items-center gap-2.5 text-[23px] font-bold"
        >
          <Image
            src="/figma/gridline-symbol.svg"
            alt=""
            width={30}
            height={30}
          />
          Gridline
        </Link>
        <button
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls={`${workspace}-navigation`}
          onClick={toggleMenu}
          className="rounded-lg p-2 text-[#c5d6d5] hover:bg-[#1e4650] lg:hidden"
        >
          {open ? (
            <X aria-hidden className="size-5" />
          ) : (
            <Menu aria-hidden className="size-5" />
          )}
        </button>
      </div>
      <div
        id={`${workspace}-navigation`}
        className={`${open ? "flex" : "hidden"} flex-col px-3 pb-5 lg:flex lg:flex-1 lg:pb-6`}
      >
        <p className="mt-5 px-3 text-[10px] font-semibold tracking-[0.12em] text-[#98bcbb] lg:mt-9">
          {workspace === "admin" ? "ADMIN WORKSPACE" : "TECHNICIAN WORKSPACE"}
        </p>
        <nav aria-label={`${workspace} navigation`} className="mt-5 flex-1">
          <ul className="space-y-1.5">
            {navigation.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== `/${workspace}` &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#98bcbb] ${active ? "bg-[#1e4650] font-semibold text-white" : "text-[#c5d6d5] hover:bg-[#1e4650]"}`}
                  >
                    <item.icon aria-hidden className="size-[18px] shrink-0" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
