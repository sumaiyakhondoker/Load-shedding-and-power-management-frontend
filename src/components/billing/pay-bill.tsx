"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BillingError } from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import type { BillDetails } from "@/lib/billing";
import {
  clearCheckoutAttempt,
  getCheckoutAttempt,
  startBillCheckout,
} from "@/lib/checkout";

export function PayBill({
  bill,
  userId,
}: {
  bill: BillDetails;
  userId: string;
}) {
  const [canResume, setCanResume] = useState(false);
  const queryClient = useQueryClient();
  const pending = bill.payments.find((payment) => payment.status === "PENDING");

  useEffect(() => {
    for (const payment of bill.payments) {
      if (payment.status !== "PENDING")
        clearCheckoutAttempt(userId, bill.id, payment.id);
    }
    const attempt = getCheckoutAttempt(userId, bill.id);
    setCanResume(
      !!pending &&
        !!attempt &&
        (!attempt.paymentId || attempt.paymentId === pending.id),
    );
  }, [bill.id, bill.payments, pending, userId]);

  const checkout = useMutation({
    mutationFn: () => startBillCheckout(userId, bill.id),
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
  });

  return (
    <div className="mt-5 space-y-3">
      {pending && (
        <p className="text-sm text-[#647980]">
          A payment attempt is pending for this bill.
        </p>
      )}
      {(!pending || canResume) && (
        <Button
          size="lg"
          disabled={checkout.isPending || checkout.isSuccess}
          onClick={() => checkout.mutate()}
          className="bg-[#147f73] px-4 text-white hover:bg-[#116a61]"
        >
          {(checkout.isPending || checkout.isSuccess) && <LoadingIcon />}
          {checkout.isPending || checkout.isSuccess
            ? "Opening Stripe Checkout…"
            : pending
              ? "Resume Checkout"
              : "Pay Bill"}
        </Button>
      )}
      {checkout.error && <BillingError message={checkout.error.message} />}
    </div>
  );
}
