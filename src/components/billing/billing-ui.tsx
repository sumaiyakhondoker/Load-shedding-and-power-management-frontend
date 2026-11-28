import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/lib/types";

export const billingLink =
  "inline-flex items-center rounded-xl bg-[#147f73] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#116a61]";
export const fieldClass =
  "mt-1 block min-h-11 w-full rounded-xl border border-[#d7e4df] bg-white px-3 py-2 text-sm";

export function BillingPage({
  admin,
  title,
  children,
}: {
  admin: boolean;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`min-h-screen bg-[#f4f7f5] text-[#17303b] ${admin ? "" : "lg:flex"}`}
    >
      {!admin && <DashboardSidebar activeItem="bills" />}
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title={title}
          subtitle={admin ? "Gridline / ADMIN" : "Gridline / CUSTOMER"}
        />
        <main className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function BillingError({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#f1d3d0] bg-[#fff7f6] px-4 py-3 text-sm text-[#8d302a]"
    >
      {message}
      {retry && (
        <button
          type="button"
          className="ml-2 font-semibold underline"
          onClick={retry}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function BillStatusBadge({ status }: { status: string }) {
  const tone =
    {
      PAID: "bg-[#e5f3ef] text-[#147f73]",
      UNPAID: "bg-[#fff3d6] text-[#78520c]",
      PENDING: "bg-[#fff3d6] text-[#78520c]",
      OVERDUE: "bg-[#fff0ef] text-[#8d302a]",
      FAILED: "bg-[#fff0ef] text-[#8d302a]",
    }[status] ?? "bg-[#edf3f0] text-[#485e65]";
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${tone}`}
    >
      {status.toLowerCase()}
    </span>
  );
}

export function BillingPagination({
  meta,
  onPage,
}: {
  meta: PaginationMeta;
  onPage: (page: number) => void;
}) {
  if (meta.totalPages <= 1 && meta.page === 1) return null;
  return (
    <nav
      aria-label="Result pages"
      className="mt-4 flex items-center justify-between gap-3 text-sm"
    >
      <span>
        Page {meta.page} · {meta.total} results
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={meta.page <= 1}
          onClick={() => onPage(meta.page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPage(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
