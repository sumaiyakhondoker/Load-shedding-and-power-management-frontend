"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import {
  BillingError,
  BillingPage,
  BillingPagination,
  BillStatusBadge,
  billingLink,
  fieldClass,
} from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { apiGet } from "@/lib/api-client";
import {
  type BillList as BillListData,
  billingAmount,
  billingDate,
  billingPeriod,
  billStatuses,
  isPayable,
} from "@/lib/billing";
import { startBillCheckout } from "@/lib/checkout";
import { useSessionStore } from "@/lib/session-store";

const filterSchema = z.object({
  status: z.union([z.enum(billStatuses), z.literal("")]),
  search: z.string().trim().max(100, "Search must be 100 characters or fewer."),
});
type FilterValues = z.infer<typeof filterSchema>;

function BillListPayButton({
  billId,
  userId,
}: {
  billId: string;
  userId: string;
}) {
  const queryClient = useQueryClient();
  const checkout = useMutation({
    mutationFn: () => startBillCheckout(userId, billId),
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
  });

  return (
    <div className="space-y-2">
      <Button
        type="button"
        disabled={checkout.isPending || checkout.isSuccess}
        onClick={() => checkout.mutate()}
        className="h-10 rounded-xl bg-[#147f73] px-4 text-white hover:bg-[#116a61]"
      >
        {(checkout.isPending || checkout.isSuccess) && <LoadingIcon />}
        {checkout.isPending || checkout.isSuccess
          ? "Opening Checkout…"
          : "Pay Bill"}
      </Button>
      {checkout.error && <BillingError message={checkout.error.message} />}
    </div>
  );
}

export function BillList({ admin }: { admin: boolean }) {
  const user = useSessionStore((state) => state.user);
  const [page, setPage] = useState(1);
  const filterForm = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: { status: "", search: "" },
  });
  const status = useWatch({ control: filterForm.control, name: "status" });
  const [search, setSearch] = useState("");
  const basePath = admin ? "/admin/bills" : "/dashboard/bills";
  const billQuery = useQuery({
    queryKey: ["bills", "list", admin, page, status, search],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      return apiGet<BillListData>(
        `/api/v1/bills${admin ? "" : "/my-bills"}?${params}`,
        { signal },
      );
    },
    placeholderData: keepPreviousData,
  });

  return (
    <BillingPage admin={admin} title="Electricity bills">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">
          {admin ? "All electricity bills" : "My electricity bills"}
        </h1>
        {admin && (
          <Link className={billingLink} href="/admin/bills/new">
            Generate Bill
          </Link>
        )}
      </div>
      <div className="my-5 flex flex-wrap items-end gap-4">
        <label className="text-sm font-medium">
          Bill status
          <select
            className={fieldClass}
            {...filterForm.register("status", { onChange: () => setPage(1) })}
          >
            <option value="">All statuses</option>
            {billStatuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        {admin && (
          <form
            onSubmit={filterForm.handleSubmit((values) => {
              setSearch(values.search);
              setPage(1);
            })}
            className="flex items-end gap-2"
            noValidate
          >
            <label className="text-sm font-medium">
              Bill number or customer
              <input
                {...filterForm.register("search")}
                type="search"
                className={fieldClass}
                aria-invalid={!!filterForm.formState.errors.search}
              />
              {filterForm.formState.errors.search && (
                <span className="block text-xs text-[#8d302a]">
                  {filterForm.formState.errors.search.message}
                </span>
              )}
            </label>
            <button type="submit" className={billingLink}>
              Search
            </button>
          </form>
        )}
      </div>
      <section
        aria-label="Electricity bills"
        aria-busy={billQuery.isFetching}
        className="overflow-x-auto rounded-[14px] bg-white p-5"
      >
        {billQuery.isPending && (
          <output className="flex items-center justify-center gap-2 py-8 text-center text-sm text-[#647980]">
            <LoadingIcon />
            Loading bills…
          </output>
        )}
        {billQuery.isError && (
          <BillingError
            message={billQuery.error.message}
            retry={() => void billQuery.refetch()}
          />
        )}
        {billQuery.data?.bills.length === 0 && (
          <p className="py-8 text-center text-sm text-[#647980]">
            {status || search
              ? "No bills match your filters."
              : "No electricity bills have been issued yet."}
          </p>
        )}
        {billQuery.data && billQuery.data.bills.length > 0 && (
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-[#dde8e4] text-xs uppercase text-[#647980]">
              <tr>
                {[
                  "Billing period",
                  ...(admin ? ["Customer"] : []),
                  "Consumed units",
                  "Amount",
                  "Due date",
                  "Status",
                  ...(!admin ? ["Action"] : []),
                ].map((heading) => (
                  <th className="px-2 py-3" key={heading} scope="col">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {billQuery.data.bills.map((bill) => (
                <tr
                  key={bill.id}
                  className="border-b border-[#edf3f0] last:border-0"
                >
                  <td className="px-2 py-4">
                    <Link
                      className="font-semibold text-[#147f73] hover:underline"
                      href={`${basePath}/${bill.id}`}
                    >
                      {billingPeriod(bill)}{" "}
                      <span className="sr-only">{bill.billNumber}</span>
                    </Link>
                  </td>
                  {admin && (
                    <td className="px-2 py-4">
                      {bill.customer.name}
                      <span className="block text-xs text-[#647980]">
                        {bill.customer.email}
                      </span>
                    </td>
                  )}
                  <td className="px-2 py-4">{bill.consumedUnits} kWh</td>
                  <td className="px-2 py-4 font-semibold">
                    {billingAmount(bill.totalAmount, bill.currency)}
                  </td>
                  <td className="px-2 py-4">{billingDate(bill.dueDate)}</td>
                  <td className="px-2 py-4">
                    <BillStatusBadge status={bill.status} />
                  </td>
                  {!admin && (
                    <td className="px-2 py-4">
                      {user && isPayable(bill) && (
                        <BillListPayButton billId={bill.id} userId={user.id} />
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {billQuery.data && !billQuery.isPlaceholderData && (
        <BillingPagination meta={billQuery.data.meta} onPage={setPage} />
      )}
    </BillingPage>
  );
}
