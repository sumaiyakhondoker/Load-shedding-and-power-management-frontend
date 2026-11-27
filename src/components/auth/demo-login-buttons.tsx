"use client";

import type { UserRole } from "@/lib/types";

type DemoAccount = {
  role: UserRole;
  label: string;
  email?: string;
  password?: string;
};

const demoAccounts: DemoAccount[] = [
  {
    role: "ADMIN",
    label: "Login as Admin",
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD,
  },
  {
    role: "TECHNICIAN",
    label: "Login as Technician",
    email: process.env.NEXT_PUBLIC_DEMO_TECHNICIAN_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_TECHNICIAN_PASSWORD,
  },
  {
    role: "CUSTOMER",
    label: "Login as Customer",
    email: process.env.NEXT_PUBLIC_DEMO_CUSTOMER_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_CUSTOMER_PASSWORD,
  },
];

export function DemoLoginButtons({
  disabled,
  onLogin,
}: {
  disabled?: boolean;
  onLogin: (email: string, password: string) => void;
}) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return null;
  }

  const configured = demoAccounts.every(
    (account) => account.email && account.password,
  );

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
            disabled={
              disabled || !configured || !account.email || !account.password
            }
            onClick={() => {
              if (account.email && account.password) {
                onLogin(account.email, account.password);
              }
            }}
            className="min-h-10 rounded-[9px] border border-[#d7e4df] px-2 text-[12px] font-semibold text-[#147f73] transition hover:bg-[#edf5f1] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {account.label}
          </button>
        ))}
      </div>
      {!configured && (
        <p className="mt-3 text-center text-[11px] leading-5 text-[#8b5e16]">
          Demo accounts are not configured. See the assessment demo setup
          requirements.
        </p>
      )}
    </section>
  );
}
