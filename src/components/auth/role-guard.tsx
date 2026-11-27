"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome } from "@/lib/auth";
import type { UserRole } from "@/lib/types";

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const router = useRouter();
  const { status, user, error, restoreSession } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (
      status === "authenticated" &&
      user &&
      !allowedRoles.includes(user.role)
    ) {
      router.replace(getRoleHome(user.role));
    }
  }, [allowedRoles, router, status, user]);

  if (status === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f4f7f5] px-5 text-center text-sm text-[#647980]">
        <p role="alert">
          Your session could not be restored{error ? `: ${error}` : ""}.
        </p>
        <button
          type="button"
          onClick={() => void restoreSession()}
          className="font-semibold text-[#147f73] hover:underline"
        >
          Retry
        </button>
      </main>
    );
  }

  if (
    status !== "authenticated" ||
    !user ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm text-[#647980]">
        <output>
          {status === "unauthenticated"
            ? "Redirecting to sign in…"
            : "Checking your session…"}
        </output>
      </main>
    );
  }

  return children;
}
