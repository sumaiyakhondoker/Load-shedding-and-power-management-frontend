"use client";

import { RoleGuard } from "@/components/auth/role-guard";
import type { UserRole } from "@/lib/types";

const customerRoles: UserRole[] = ["CUSTOMER"];

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return <RoleGuard allowedRoles={customerRoles}>{children}</RoleGuard>;
}
