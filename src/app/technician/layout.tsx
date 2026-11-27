import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import type { UserRole } from "@/lib/types";

const technicianRoles: UserRole[] = ["TECHNICIAN"];

export default function TechnicianLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuard allowedRoles={technicianRoles}>{children}</RoleGuard>;
}
