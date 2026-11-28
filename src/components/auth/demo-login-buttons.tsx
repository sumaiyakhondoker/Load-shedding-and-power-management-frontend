"use client";

import { LoadingIcon } from "@/components/ui/loading-icon";
import type { UserRole } from "@/lib/types";

type DemoAccount = {
  role: UserRole;
  label: string;
};

const demoAccounts: DemoAccount[] = [
  {
    role: "ADMIN",
    label: "Login as Admin",
  },
  {
    role: "TECHNICIAN",
    label: "Login as Technician",
  },
  {
    role: "CUSTOMER",
    label: "Login as Customer",
  },
];

export function DemoLoginButtons({
  disabled,
  onLogin,
  pendingRole,
}: {
  disabled?: boolean;
  onLogin: (role: UserRole) => void;
  pendingRole?: UserRole;
}) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return (
      <p className="mt-5 text-center text-xs text-[#647980]">
        Demo sign-in is not enabled for this deployment.
      </p>
    );
  }

  // Enable only after the backend has deployed an isolated demo endpoint.
  const supported = process.env.NEXT_PUBLIC_DEMO_BACKEND_ENABLED === "true";

  return (
    <section
      aria-label="Demo sign in"
      className="mt-6 border-t border-[#e5edeb] pt-5"
    >
      <p className="mb-3 text-center text-[12px] font-semibold text-[#647980]">
        Assessment demo accounts
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {demoAccounts.map((account) => (
          <button
            key={account.role}
            type="button"
            disabled={disabled || !supported}
            onClick={() => onLogin(account.role)}
            className="min-h-10 rounded-[9px] border border-[#d7e4df] px-2 text-[12px] font-semibold text-[#147f73] transition hover:bg-[#edf5f1] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pendingRole === account.role ? (
              <span className="inline-flex items-center gap-2">
                <LoadingIcon />
                Signing in…
              </span>
            ) : (
              account.label
            )}
          </button>
        ))}
      </div>
      {!supported && (
        <p className="mt-3 text-center text-[11px] leading-5 text-[#8b5e16]">
          Demo sign-in is unavailable until the assessment backend enables its
          dedicated demo endpoint.
        </p>
      )}
    </section>
  );
}
