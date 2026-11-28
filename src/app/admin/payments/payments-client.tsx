"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api-client";
import { fetchPayments, paymentStatuses } from "@/lib/billing";
import type { Payment } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
});
const filterSchema = z.object({
  status: z.union([z.enum(paymentStatuses), z.literal("")]),
});

function AdminPaymentsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const rawPage = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 100000 ? rawPage : 1;
  const billId = params.get("billId");
  const status = paymentStatuses.find(
    (value) => value === params.get("status"),
  );
  const filterForm = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    values: { status: status ?? "" },
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const paymentsQuery = useQuery({
    queryKey: ["payments", "admin", page, status, billId],
    queryFn: ({ signal }) => {
      const query = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) query.set("status", status);
      if (billId) query.set("billId", billId);
      return fetchPayments(query, signal);
    },
  });
  const detailQuery = useQuery({
    queryKey: ["payments", "admin", "detail", selectedId],
    queryFn: ({ signal }) =>
      apiGet<Payment>(`/api/v1/payments/${selectedId}`, { signal }),
    enabled: Boolean(selectedId),
  });

  function navigate(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`${pathname}?${next}`);
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <DashboardHeader
        title="Payment management"
        subtitle="Verified Stripe payment history"
      />
      <main className="mx-auto max-w-[1200px] px-5 py-8">
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="mt-2 text-sm text-[#647980]">
          View transactions and their backend verified status.
        </p>
        <label className="mt-6 block w-fit text-sm font-medium">
          Status
          <select
            {...filterForm.register("status", {
              onChange: (event) =>
                navigate({ status: event.target.value, page: null }),
            })}
            className="mt-1 block h-11 rounded-xl border border-[#dde8e4] bg-white px-4"
          >
            <option value="">All statuses</option>
            {paymentStatuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        {billId && (
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-[#147f73] hover:underline"
            onClick={() => navigate({ billId: null, page: null })}
          >
            Show payments for all bills
          </button>
        )}
        <section
          aria-label="Payment history"
          className="mt-5 overflow-x-auto rounded-[14px] bg-white p-5"
        >
          {paymentsQuery.isPending && (
            <output className="block space-y-3" aria-label="Loading payments">
              {[1, 2, 3].map((item) => (
                <span
                  key={item}
                  className="block h-12 animate-pulse rounded-lg bg-[#edf3f0]"
                />
              ))}
            </output>
          )}
          {paymentsQuery.isError && (
            <p role="alert" className="text-sm text-[#8d302a]">
              Could not load payments. {paymentsQuery.error.message}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => void paymentsQuery.refetch()}
              >
                Retry
              </button>
            </p>
          )}
          {paymentsQuery.data?.payments.length === 0 && (
            <p className="py-8 text-center text-sm text-[#647980]">
              {billId || status
                ? "No payments match these filters."
                : "No payments yet."}
            </p>
          )}
          {paymentsQuery.data && paymentsQuery.data.payments.length > 0 && (
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-[#dde8e4] text-xs font-semibold uppercase tracking-wide text-[#647980]">
                <tr>
                  <th className="py-3 pr-4">Payment ID</th>
                  <th className="py-3 pr-4">Customer ID</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Purpose</th>
                  <th className="py-3 pr-4">Gateway</th>
                  <th className="py-3 pr-4">Transaction ID</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {paymentsQuery.data.payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-[#edf3f0] last:border-0"
                  >
                    <td
                      className="max-w-36 truncate py-4 pr-4 font-mono text-xs"
                      title={payment.id}
                    >
                      {payment.id}
                    </td>
                    <td
                      className="max-w-36 truncate py-4 pr-4 font-mono text-xs"
                      title={payment.userId}
                    >
                      {payment.userId}
                    </td>
                    <td className="py-4 pr-4 font-semibold">
                      {new Intl.NumberFormat("en", {
                        style: "currency",
                        currency: payment.currency,
                      }).format(Number(payment.amount))}
                    </td>
                    <td className="py-4 pr-4">{payment.purpose}</td>
                    <td className="py-4 pr-4">{payment.gateway}</td>
                    <td
                      className="max-w-36 truncate py-4 pr-4 font-mono text-xs"
                      title={payment.gatewayTransactionId ?? ""}
                    >
                      {payment.gatewayTransactionId ?? "—"}
                    </td>
                    <td className="py-4 pr-4 font-semibold text-[#147f73]">
                      {payment.status}
                    </td>
                    <td className="py-4 pr-4">
                      {dateFormat.format(new Date(payment.createdAt))}
                    </td>
                    <td className="py-4">
                      <Button
                        variant="outline"
                        onClick={() => setSelectedId(payment.id)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        {paymentsQuery.data && (
          <nav
            aria-label="Payment pages"
            className="mt-4 flex items-center justify-between gap-3 text-sm"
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
        {selectedId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="payment-detail-title"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id="payment-detail-title" className="text-xl font-bold">
                  Payment details
                </h2>
                <Button variant="outline" onClick={() => setSelectedId(null)}>
                  Close
                </Button>
              </div>
              {detailQuery.isPending && (
                <output className="mt-6 block">Loading payment…</output>
              )}
              {detailQuery.isError && (
                <p role="alert" className="mt-6 text-sm text-[#8d302a]">
                  Could not load payment. {detailQuery.error.message}{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => void detailQuery.refetch()}
                  >
                    Retry
                  </button>
                </p>
              )}
              {detailQuery.data && (
                <dl className="mt-6 grid grid-cols-[130px_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
                  {(
                    [
                      ["Payment ID", detailQuery.data.id],
                      ["Customer ID", detailQuery.data.userId],
                      ["Report ID", detailQuery.data.outageReportId ?? "None"],
                      [
                        "Amount",
                        `${detailQuery.data.amount} ${detailQuery.data.currency}`,
                      ],
                      ["Purpose", detailQuery.data.purpose],
                      ["Gateway", detailQuery.data.gateway],
                      ["Status", detailQuery.data.status],
                      [
                        "Transaction ID",
                        detailQuery.data.gatewayTransactionId ?? "Pending",
                      ],
                      [
                        "Payment date",
                        dateFormat.format(new Date(detailQuery.data.createdAt)),
                      ],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="font-medium text-[#647980]">{label}</dt>
                      <dd className="break-all">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPaymentsClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Loading payments…</output>}
    >
      <AdminPaymentsContent />
    </Suspense>
  );
}
