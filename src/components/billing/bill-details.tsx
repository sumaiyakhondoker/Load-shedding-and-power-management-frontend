"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { BillForm } from "@/components/billing/bill-form";
import {
  BillingError,
  BillingPage,
  BillStatusBadge,
} from "@/components/billing/billing-ui";
import { PayBill } from "@/components/billing/pay-bill";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { apiGet, apiPatch } from "@/lib/api-client";
import {
  type BillDetails as BillDetailsData,
  billingAmount,
  billingDate,
  billingPeriod,
  isPayable,
} from "@/lib/billing";
import { useSessionStore } from "@/lib/session-store";

function AdminBillActions({ bill }: { bill: BillDetailsData }) {
  const [action, setAction] = useState<"edit" | "cancel" | null>(null);
  const queryClient = useQueryClient();
  const cancel = useMutation({
    mutationFn: () => apiPatch(`/api/v1/bills/${bill.id}/cancel`),
    onSuccess: () => {
      setAction(null);
      toast.success("Bill cancelled");
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
    },
  });

  if (!isPayable(bill)) return null;
  if (bill.payments.some((payment) => payment.status === "PENDING")) {
    return (
      <p className="mt-5 text-sm text-[#647980]">
        A payment is pending. Bill changes are paused until it is resolved.
      </p>
    );
  }

  return (
    <div className="mt-5">
      {action === "edit" ? (
        <BillForm key={bill.id} bill={bill} onDone={() => setAction(null)} />
      ) : action === "cancel" ? (
        <section
          className="rounded-[14px] bg-white p-5"
          aria-label="Confirm bill cancellation"
        >
          <p className="text-sm">
            Cancel this electricity bill? Customers will no longer be able to
            pay it.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              variant="destructive"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
            >
              {cancel.isPending && <LoadingIcon />}
              {cancel.isPending ? "Cancelling…" : "Confirm cancellation"}
            </Button>
            <Button
              variant="outline"
              disabled={cancel.isPending}
              onClick={() => {
                cancel.reset();
                setAction(null);
              }}
            >
              Keep bill
            </Button>
          </div>
          {cancel.error && (
            <div className="mt-3">
              <BillingError message={cancel.error.message} />
            </div>
          )}
        </section>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setAction("edit")}>
            Edit bill
          </Button>
          <Button variant="destructive" onClick={() => setAction("cancel")}>
            Cancel bill
          </Button>
        </div>
      )}
    </div>
  );
}

export function BillDetails({ admin }: { admin: boolean }) {
  const { id } = useParams<{ id: string }>();
  const user = useSessionStore((state) => state.user);
  const billQuery = useQuery({
    queryKey: ["bills", "detail", admin, id],
    queryFn: ({ signal }) =>
      apiGet<BillDetailsData>(`/api/v1/bills/${encodeURIComponent(id)}`, {
        signal,
      }),
    refetchInterval: (query) =>
      query.state.data?.payments.some((payment) => payment.status === "PENDING")
        ? 5000
        : false,
  });
  const bill = billQuery.data;
  const fields = bill && [
    ["Billing period", billingPeriod(bill)],
    ["Consumed units", `${bill.consumedUnits} kWh`],
    ["Total payable", billingAmount(bill.totalAmount, bill.currency)],
    ["Due date", billingDate(bill.dueDate)],
    ["Previous meter reading", `${bill.previousMeterReading} kWh`],
    ["Current meter reading", `${bill.currentMeterReading} kWh`],
    ["Electricity rate", `${bill.ratePerUnit} ${bill.currency}/kWh`],
    [
      "Additional charges",
      billingAmount(bill.additionalCharges, bill.currency),
    ],
    ["Issue date", billingDate(bill.issueDate)],
    ...(admin ? [["Customer ID", bill.customerId]] : []),
  ];

  return (
    <BillingPage admin={admin} title="Electricity bills">
      <Link
        href={admin ? "/admin/bills" : "/dashboard/bills"}
        className="text-sm font-semibold text-[#147f73] hover:underline"
      >
        Back to electricity bills
      </Link>
      <h1 className="my-5 text-2xl font-bold">Electricity bill details</h1>
      {billQuery.isPending && (
        <output className="flex items-center gap-2 rounded-[14px] bg-white p-6 text-sm text-[#647980]">
          <LoadingIcon />
          Loading bill…
        </output>
      )}
      {billQuery.isError && (
        <BillingError
          message={billQuery.error.message}
          retry={() => void billQuery.refetch()}
        />
      )}
      {bill && fields && (
        <>
          <section
            aria-label="Bill summary"
            className="rounded-[14px] bg-white p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">{billingPeriod(bill)}</h2>
              <BillStatusBadge status={bill.status} />
            </div>
            <p className="mt-2 break-all text-xs text-[#647980]">
              {bill.billNumber}
            </p>
            <dl className="mt-6 grid gap-5 border-t border-[#dde8e4] pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {fields.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-[#647980]">{label}</dt>
                  <dd className="mt-1 break-words font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {!admin && user && isPayable(bill) && (
              <PayBill key={bill.id} bill={bill} userId={user.id} />
            )}
          </section>
          {admin && <AdminBillActions key={bill.id} bill={bill} />}
          <section
            className="mt-5 rounded-[14px] bg-white p-5 sm:p-7"
            aria-label="Payment attempts"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Payment attempts</h2>
              <Link
                href={`${admin ? "/admin" : "/dashboard"}/payments?billId=${bill.id}`}
                className="text-sm font-semibold text-[#147f73] hover:underline"
              >
                View payment history
              </Link>
            </div>
            {bill.payments.length === 0 && (
              <p className="mt-3 text-sm text-[#647980]">
                No payment attempts for this bill.
              </p>
            )}
            {[...bill.payments]
              .sort((left, right) =>
                right.createdAt.localeCompare(left.createdAt),
              )
              .map((payment) => (
                <div
                  key={payment.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf3f0] py-3 text-sm last:border-0"
                >
                  <time dateTime={payment.createdAt}>
                    {billingDate(payment.createdAt)}
                  </time>
                  <span className="font-semibold">
                    {billingAmount(payment.amount, bill.currency)}
                  </span>
                  <BillStatusBadge status={payment.status} />
                </div>
              ))}
          </section>
        </>
      )}
    </BillingPage>
  );
}
