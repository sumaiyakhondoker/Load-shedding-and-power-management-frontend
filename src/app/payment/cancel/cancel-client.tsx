"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Payment } from "@/app/dashboard/payments/payments-client";
import { PublicHeader } from "@/components/public-header";
import { apiGet } from "@/lib/api-client";

export default function PaymentCancelClient() {
  const [paymentId, setPaymentId] = useState<string | null>(null);
  useEffect(() => {
    setPaymentId(sessionStorage.getItem("gridlinePendingPaymentId"));
  }, []);
  const paymentQuery = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: ({ signal }) =>
      apiGet<Payment>(`/api/v1/payments/${paymentId}`, { signal }),
    enabled: !!paymentId,
  });

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <PublicHeader />
      <main className="mx-auto max-w-[900px] px-5 py-20">
        <section className="rounded-[14px] bg-white p-8 sm:p-12">
          <span className="text-4xl text-[#147f73]" aria-hidden="true">
            !
          </span>
          <h1 className="mt-4 text-3xl font-bold">Checkout not completed</h1>
          <p className="mt-4 text-[#647980]">
            You left Stripe Checkout. Your payment history shows the status
            recorded by the backend.
          </p>
          {paymentId && (
            <div className="mt-8 rounded-xl bg-[#f4f7f5] p-4 text-sm">
              <p className="font-semibold">Payment reference: {paymentId}</p>
              {paymentQuery.isPending && (
                <output className="mt-2 block text-[#647980]">
                  Checking recorded status…
                </output>
              )}
              {paymentQuery.isError && (
                <p role="alert" className="mt-2 text-red-700">
                  Could not load status.{" "}
                  <button
                    type="button"
                    onClick={() => paymentQuery.refetch()}
                    className="underline"
                  >
                    Retry
                  </button>
                </p>
              )}
              {paymentQuery.data && (
                <p className="mt-2 text-[#647980]">
                  Recorded status: <strong>{paymentQuery.data.status}</strong>
                </p>
              )}
            </div>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/payments"
              className="rounded-xl bg-[#147f73] px-5 py-3 text-sm font-semibold text-white"
            >
              Payment history
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-[#dde8e4] px-5 py-3 text-sm font-semibold"
            >
              Dashboard
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
