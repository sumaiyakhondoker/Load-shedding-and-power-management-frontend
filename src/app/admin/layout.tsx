import type { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { WorkspaceSidebar } from "@/components/dashboard/workspace-sidebar";
import type { UserRole } from "@/lib/types";

const adminRoles: UserRole[] = ["ADMIN"];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={adminRoles}>
      <div className="min-h-screen bg-[#f4f7f5] lg:flex">
        <WorkspaceSidebar workspace="admin" />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </RoleGuard>
  );
}
