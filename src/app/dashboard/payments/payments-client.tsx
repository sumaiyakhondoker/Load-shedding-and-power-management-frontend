"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { ApiError, apiGet, apiPost } from "@/lib/api-client";
import type { PaginationMeta } from "@/lib/types";

export type Payment = {
  id: string;
  userId: string;
  outageReportId: string | null;
  amount: string | number;
  currency: string;
  gateway: string;
  gatewayTransactionId: string | null;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  purpose: string;
  createdAt: string;
  updatedAt: string;
};
const statuses = ["PENDING", "PAID", "FAILED", "CANCELLED"] as const;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});

function PaymentsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageValue = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageValue) && pageValue > 0 && pageValue <= 100000
      ? pageValue
      : 1;
  const status = statuses.find((value) => value === params.get("status"));
  const paymentsQuery = useQuery({
    queryKey: ["payments", "customer", page, status],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) query.set("status", status);
      return apiGet<{ payments: Payment[]; meta: PaginationMeta }>(
        `/api/v1/payments?${query}`,
        { signal },
      );
    },
  });
  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }
  const checkout = useMutation({
    mutationFn: async () => {
      const key =
        sessionStorage.getItem("gridlinePendingPaymentKey") ??
        crypto.randomUUID();
      sessionStorage.setItem("gridlinePendingPaymentKey", key);
      return apiPost<{
        paymentId: string;
        checkoutUrl: string;
        sessionId: string;
      }>(
        "/api/v1/payments/initiate",
        {},
        { headers: { "Idempotency-Key": key } },
      );
    },
    onSuccess: ({ paymentId, checkoutUrl }) => {
      sessionStorage.setItem("gridlinePendingPaymentId", paymentId);
      window.location.assign(checkoutUrl);
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        sessionStorage.removeItem("gridlinePendingPaymentKey");
      }
      toast.error(error.message);
    },
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b] lg:flex">
      <DashboardSidebar activeItem="payments" />
      <div className="min-w-0 flex-1">
        <DashboardHeader
          title="Payments & history"
          subtitle="Your Stripe test mode transactions"
        />
        <main className="mx-auto max-w-[1200px] px-5 py-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">My transactions</h1>
              <p className="mt-2 text-sm text-[#647980]">
                Voluntary support contributions and their verified status.
              </p>
            </div>
            <Button
              disabled={checkout.isPending}
              onClick={() => checkout.mutate()}
              className="bg-[#147f73] text-white hover:bg-[#106c62]"
            >
              {checkout.isPending ? "Opening checkout…" : "Make payment"}
            </Button>
          </div>
          <div className="mt-6">
            <label htmlFor="payment-status" className="sr-only">
              Filter payment status
            </label>
            <select
              id="payment-status"
              value={status ?? ""}
              onChange={(event) =>
                navigate({ status: event.target.value, page: null })
              }
              className="h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
            >
              <option value="">All statuses</option>
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <section
            aria-label="Payment history"
            className="mt-5 rounded-[14px] bg-white p-5"
          >
            {paymentsQuery.isPending && (
              <output className="block space-y-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-20 animate-pulse rounded-xl bg-[#edf3f0]"
                  />
                ))}
              </output>
            )}
            {paymentsQuery.isError && (
              <div role="alert">
                Could not load payments. {paymentsQuery.error.message}{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={() => paymentsQuery.refetch()}
                >
                  Retry
                </button>
              </div>
            )}
            {paymentsQuery.data?.payments.length === 0 && (
              <p className="py-8 text-center text-[#647980]">
                No payments found.
              </p>
            )}
            {paymentsQuery.data?.payments.map((payment) => (
              <article
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dde8e4] py-4 last:border-0"
              >
                <div>
                  <h2 className="font-semibold">{payment.purpose}</h2>
                  <p className="mt-1 text-sm text-[#647980]">
                    {dateFormat.format(new Date(payment.createdAt))} ·{" "}
                    {payment.gateway} · {payment.id}
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {new Intl.NumberFormat("en", {
                      style: "currency",
                      currency: payment.currency,
                    }).format(Number(payment.amount))}
                  </p>
                </div>
                <span className="rounded-full bg-[#e5f3ef] px-3 py-1 text-xs font-semibold text-[#147f73]">
                  {payment.status}
                </span>
              </article>
            ))}
          </section>
          {paymentsQuery.data && (
            <nav
              aria-label="Payment pages"
              className="mt-4 flex items-center justify-between text-sm"
            >
              <span>
                {paymentsQuery.data.meta.total} payments · Page {page}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => navigate({ page: String(page - 1) })}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page >= paymentsQuery.data.meta.totalPages}
                  onClick={() => navigate({ page: String(page + 1) })}
                >
                  Next
                </Button>
              </div>
            </nav>
          )}
        </main>
      </div>
    </div>
  );
}

export default function PaymentsClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading payments…</output>}
    >
      <PaymentsContent />
    </Suspense>
  );
}
