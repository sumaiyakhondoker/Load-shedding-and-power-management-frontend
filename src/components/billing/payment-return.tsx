"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import {
  BillingError,
  BillStatusBadge,
  billingLink,
} from "@/components/billing/billing-ui";
import { PublicHeader } from "@/components/public-header";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { apiGet, apiPost } from "@/lib/api-client";
import { billingAmount } from "@/lib/billing";
import {
  type CheckoutReference,
  clearCheckoutAttempt,
  getCheckoutAttempt,
  getCheckoutReference,
} from "@/lib/checkout";
import { useSessionStore } from "@/lib/session-store";
import type { Payment, UserRole } from "@/lib/types";

const customerRoles: UserRole[] = ["CUSTOMER"];

function PaymentReturnContent({ cancelled }: { cancelled: boolean }) {
  const user = useSessionStore((state) => state.user);
  const queryClient = useQueryClient();
  const sessionId = useSearchParams().get("session_id");
  const reconciliationAttempted = useRef<string | null>(null);
  const [verificationComplete, setVerificationComplete] = useState(false);
  const [reference, setReference] = useState<
    CheckoutReference | null | undefined
  >(undefined);
  useEffect(() => {
    setReference(getCheckoutReference());
  }, []);
  const currentReference = reference?.userId === user?.id ? reference : null;
  const paymentId = currentReference?.paymentId;
  const lookupBySession = !cancelled && !!sessionId;
  const matchesReturn =
    lookupBySession ||
    (!!currentReference &&
      (cancelled || currentReference.sessionId === sessionId));

  const paymentQuery = useQuery({
    queryKey: ["payments", "checkout", user?.id, sessionId, paymentId],
    queryFn: ({ signal }) =>
      apiGet<Payment>(
        lookupBySession
          ? `/api/v1/payments/checkout-session/${encodeURIComponent(sessionId)}`
          : `/api/v1/payments/${paymentId}`,
        {
          signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
        },
      ),
    enabled: !!user && matchesReturn,
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING" && query.state.status !== "error"
        ? 4000
        : false,
  });
  const payment = paymentQuery.data;
  const verified =
    !!user &&
    payment?.userId === user.id &&
    (lookupBySession
      ? payment.gatewayTransactionId === sessionId
      : !!currentReference &&
        payment.billId === currentReference.billId &&
        payment.gatewayTransactionId === currentReference.sessionId);
  const status = verified ? payment?.status : undefined;

  useEffect(() => {
    if (
      cancelled ||
      status !== "PENDING" ||
      !currentReference ||
      payment?.id !== currentReference.paymentId
    )
      return;
    if (reconciliationAttempted.current === currentReference.paymentId) return;

    const attempt = getCheckoutAttempt(
      currentReference.userId,
      currentReference.billId,
    );
    if (!attempt?.key || attempt.paymentId !== currentReference.paymentId) {
      setVerificationComplete(true);
      return;
    }

    reconciliationAttempted.current = currentReference.paymentId;
    // Reuse the original idempotency key so the backend can check the existing
    // Stripe session without creating a second payment attempt.
    void (async () => {
      try {
        await apiPost(
          "/api/v1/payments/initiate",
          { billId: currentReference.billId },
          {
            headers: { "Idempotency-Key": attempt.key },
            signal: AbortSignal.timeout(15000),
          },
        );
      } catch {
        // A completed session can return a conflict after the backend settles it.
      } finally {
        await paymentQuery.refetch();
        setVerificationComplete(true);
      }
    })();
  }, [cancelled, currentReference, payment?.id, paymentQuery, status]);

  useEffect(() => {
    if (!status) return;
    if (currentReference && status !== "PENDING") {
      clearCheckoutAttempt(
        currentReference.userId,
        currentReference.billId,
        currentReference.paymentId,
      );
    }
    void queryClient.invalidateQueries({ queryKey: ["bills"] });
    void queryClient.invalidateQueries({ queryKey: ["payments", "customer"] });
  }, [currentReference, queryClient, status]);

  const loading =
    reference === undefined ||
    (matchesReturn && paymentQuery.isPending) ||
    (!cancelled &&
      !!currentReference &&
      status === "PENDING" &&
      !verificationComplete);
  let title = cancelled ? "Checkout ended" : "Payment status unavailable";
  let description = cancelled
    ? "You left Stripe Checkout. Open payment history to see your latest transactions."
    : "Open payment history to check your latest transactions.";
  if (loading) {
    title = "Checking payment";
    description = "Getting the latest payment status…";
  } else if (!cancelled && currentReference && !matchesReturn) {
    title = "Checkout reference mismatch";
  } else if (paymentQuery.isError) {
    title = "Could not check payment";
  } else if (payment && !verified) {
    title = "Checkout reference mismatch";
  } else if (status === "PAID") {
    title = "Payment verified";
    description =
      "Stripe confirmed your payment. Your electricity bill is paid.";
  } else if (status === "PENDING") {
    title = cancelled
      ? "Checkout ended · payment pending"
      : "Payment verification pending";
    description = cancelled
      ? "The payment attempt is still pending. You can return to the bill to resume Checkout if the session is open."
      : "Waiting for Stripe confirmation. This page checks for updates automatically.";
  } else if (status === "CANCELLED" || status === "FAILED") {
    title = status === "CANCELLED" ? "Payment cancelled" : "Payment failed";
    description =
      "Return to the bill to check its balance and start another payment if eligible.";
  }

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#17303b]">
      <PublicHeader dashboardHref="/dashboard" />
      <main className="mx-auto max-w-[900px] px-5 py-20">
        <section
          className="rounded-[14px] bg-white p-8 sm:p-12"
          aria-busy={loading}
        >
          <div aria-live="polite">
            <h1 className="flex items-center gap-3 text-3xl font-bold">
              {loading && <LoadingIcon className="size-7" />}
              {title}
            </h1>
            <p className="mt-4 text-[#647980]">{description}</p>
          </div>
          {paymentQuery.isError && (
            <div className="mt-4">
              <BillingError
                message={paymentQuery.error.message}
                retry={() => void paymentQuery.refetch()}
              />
            </div>
          )}
          {verified && payment && !loading && (
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#dde8e4] pt-5 text-sm">
              <span className="font-semibold">
                {billingAmount(payment.amount, payment.currency)}
              </span>
              <BillStatusBadge status={payment.status} />
              <span className="break-all text-[#647980]">{payment.id}</span>
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/dashboard/payments" className={billingLink}>
              View payment history
            </Link>
            <Link
              href={
                verified && payment?.billId
                  ? `/dashboard/bills/${payment.billId}`
                  : "/dashboard/bills"
              }
              className="text-sm font-semibold text-[#147f73] hover:underline"
            >
              {verified ? "Back to bill" : "View electricity bills"}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export function PaymentReturn({ cancelled = false }: { cancelled?: boolean }) {
  return (
    <RoleGuard allowedRoles={customerRoles}>
      <Suspense
        fallback={<output className="block p-8">Checking payment…</output>}
      >
        <PaymentReturnContent cancelled={cancelled} />
      </Suspense>
    </RoleGuard>
  );
}
