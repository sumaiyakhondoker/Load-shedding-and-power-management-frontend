"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Payment } from "@/app/dashboard/payments/payments-client";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { apiGet } from "@/lib/api-client";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [paymentId, setPaymentId] = useState<string | null>(null);
  useEffect(() => {
    setPaymentId(sessionStorage.getItem("gridlinePendingPaymentId"));
  }, []);
  const paymentQuery = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: ({ signal }) =>
      apiGet<Payment>(`/api/v1/payments/${paymentId}`, { signal }),
    enabled: !!paymentId,
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING" ? 3000 : false,
  });
  const payment = paymentQuery.data;
  const sessionMatches =
    !!sessionId && payment?.gatewayTransactionId === sessionId;
  useEffect(() => {
    if (payment?.status && payment.status !== "PENDING")
      sessionStorage.removeItem("gridlinePendingPaymentKey");
  }, [payment?.status]);

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[900px] px-5 py-20">
        <section
          className="rounded-[14px] bg-white p-8 sm:p-12"
          aria-live="polite"
        >
          {!paymentId ? (
            <>
              <h1 className="text-3xl font-bold">Payment status unavailable</h1>
              <p className="mt-4 text-[#647980]">
                This browser has no checkout reference. Open payment history to
                inspect your transactions.
              </p>
            </>
          ) : paymentQuery.isPending ? (
            <output className="block">
              <h1 className="text-3xl font-bold">Checking payment</h1>
              <p className="mt-4 text-[#647980]">
                Waiting for the latest backend status…
              </p>
            </output>
          ) : paymentQuery.isError ? (
            <div role="alert">
              <h1 className="text-3xl font-bold">Could not check payment</h1>
              <p className="mt-4 text-[#647980]">
                {paymentQuery.error.message}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => paymentQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !sessionMatches ? (
            <div role="alert">
              <h1 className="text-3xl font-bold">
                Checkout reference mismatch
              </h1>
              <p className="mt-4 text-[#647980]">
                The returned checkout session does not match the payment record.
                Check your payment history.
              </p>
            </div>
          ) : payment?.status === "PAID" ? (
            <>
              <span className="text-4xl text-[#147f73]" aria-hidden="true">
                ✓
              </span>
              <h1 className="mt-4 text-3xl font-bold">Payment verified</h1>
              <p className="mt-4 text-[#647980]">
                The backend has confirmed your payment through Stripe.
              </p>
            </>
          ) : payment?.status === "PENDING" ? (
            <>
              <h1 className="text-3xl font-bold">
                Payment verification pending
              </h1>
              <p className="mt-4 text-[#647980]">
                Stripe checkout returned. Waiting for webhook verification. This
                page checks the backend again automatically.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold">Payment not completed</h1>
              <p className="mt-4 text-[#647980]">
                Current backend status: {payment?.status}.
              </p>
            </>
          )}
          {payment && (
            <dl className="mt-8 space-y-3 border-t border-[#dde8e4] pt-6 text-sm">
              <div>
                <dt className="text-[#647980]">Payment reference</dt>
                <dd className="mt-1 font-semibold">{payment.id}</dd>
              </div>
              <div>
                <dt className="text-[#647980]">Purpose</dt>
                <dd className="mt-1 font-semibold">{payment.purpose}</dd>
              </div>
              <div>
                <dt className="text-[#647980]">Amount</dt>
                <dd className="mt-1 font-semibold">
                  {new Intl.NumberFormat("en", {
                    style: "currency",
                    currency: payment.currency,
                  }).format(Number(payment.amount))}
                </dd>
              </div>
            </dl>
          )}
          <Link
            href="/dashboard/payments"
            className="mt-8 inline-block rounded-xl bg-[#147f73] px-5 py-3 text-sm font-semibold text-white"
          >
            View payment history
          </Link>
        </section>
      </main>
    </div>
  );
}

export default function PaymentSuccessClient() {
  return (
    <Suspense
      fallback={<output className="block p-8">Checking payment…</output>}
    >
      <SuccessContent />
    </Suspense>
  );
}
