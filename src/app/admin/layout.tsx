import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import type { UserRole } from "@/lib/types";

const adminRoles: UserRole[] = ["ADMIN"];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allowedRoles={adminRoles}>{children}</RoleGuard>;
}
