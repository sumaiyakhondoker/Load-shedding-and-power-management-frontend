"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  BillingError,
  BillingPage,
  BillingPagination,
  fieldClass,
} from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import {
  billingMonth,
  calculateBill,
  chargesPattern,
  type ElectricityBill,
  fetchTariffs,
  readingPattern,
} from "@/lib/billing";
import type { AuthUser, PaginationMeta } from "@/lib/types";

type Customer = Pick<AuthUser, "id" | "name" | "email">;

function CustomerPicker({
  customer,
  onSelect,
}: {
  customer: Customer | null;
  onSelect: (customer: Customer | null) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const customers = useQuery({
    queryKey: ["admin", "billing-customers", search, page],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({
        role: "CUSTOMER",
        page: String(page),
        limit: "20",
      });
      if (search) params.set("search", search);
      return apiGet<{ users: Customer[]; meta: PaginationMeta }>(
        `/api/v1/admin/users?${params}`,
        { signal },
      );
    },
  });
  const choices = customers.data?.users ?? [];
  const options =
    customer && !choices.some(({ id }) => id === customer.id)
      ? [customer, ...choices]
      : choices;

  return (
    <div className="sm:col-span-2">
      <label className="block text-sm font-medium">
        Find a customer by name or email
        <input
          type="search"
          maxLength={100}
          className={fieldClass}
          onChange={(event) => {
            setSearch(event.target.value.trim());
            setPage(1);
          }}
        />
      </label>
      <label className="mt-3 block text-sm font-medium">
        Customer
        <select
          required
          className={fieldClass}
          value={customer?.id ?? ""}
          onChange={(event) =>
            onSelect(
              options.find(({ id }) => id === event.target.value) ?? null,
            )
          }
        >
          <option value="">Select a customer</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name} · {option.email}
            </option>
          ))}
        </select>
      </label>
      {customers.isPending && (
        <output className="mt-2 block text-sm text-[#647980]">
          Loading customers…
        </output>
      )}
      {customers.isError && (
        <BillingError
          message={customers.error.message}
          retry={() => void customers.refetch()}
        />
      )}
      {customers.data?.users.length === 0 && (
        <p className="mt-2 text-sm text-[#647980]">No customers found.</p>
      )}
      {customers.data && (
        <BillingPagination meta={customers.data.meta} onPage={setPage} />
      )}
    </div>
  );
}

export function BillForm({
  bill,
  onDone,
}: {
  bill?: ElectricityBill;
  onDone?: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [previous, setPrevious] = useState(bill?.previousMeterReading ?? "");
  const [current, setCurrent] = useState(bill?.currentMeterReading ?? "");
  const [tariffId, setTariffId] = useState("");
  const tariffs = useQuery({
    queryKey: ["tariffs", "active"],
    queryFn: ({ signal }) => fetchTariffs(signal, true),
  });
  const choices =
    tariffs.data?.filter(
      (tariff) => !bill || tariff.currency === bill.currency,
    ) ?? [];
  const selectedTariff = choices.find((tariff) => tariff.id === tariffId);
  const rate =
    selectedTariff?.ratePerUnit ?? (tariffId ? "" : (bill?.ratePerUnit ?? ""));
  const currency = selectedTariff?.currency ?? bill?.currency;
  const [charges, setCharges] = useState(bill?.additionalCharges ?? "0");
  const [issueDate, setIssueDate] = useState(
    bill?.issueDate.slice(0, 10) ?? "",
  );
  const preview = calculateBill(previous, current, rate, charges || "0");

  const save = useMutation({
    mutationFn: (data: FormData) => {
      const fields = {
        previousMeterReading: previous,
        currentMeterReading: current,
        ...(selectedTariff && { tariffId: selectedTariff.id }),
        additionalCharges: charges || "0",
        dueDate: String(data.get("dueDate")),
      };
      return bill
        ? apiPatch<ElectricityBill>(`/api/v1/bills/${bill.id}`, fields)
        : apiPost<ElectricityBill>("/api/v1/bills", {
            ...fields,
            customerId: customer?.id,
            billingMonth: Number(data.get("month")),
            billingYear: Number(data.get("year")),
            issueDate,
          });
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      toast.success(bill ? "Bill updated" : "Electricity bill generated");
      if (bill) onDone?.();
      else router.push(`/admin/bills/${saved.id}`);
    },
  });
  const fields = [
    {
      label: "Previous meter reading (kWh)",
      value: previous,
      setValue: setPrevious,
      pattern: readingPattern,
      required: true,
    },
    {
      label: "Current meter reading (kWh)",
      value: current,
      setValue: setCurrent,
      pattern: readingPattern,
      required: true,
    },
    {
      label: "Additional charges",
      value: charges,
      setValue: setCharges,
      pattern: chargesPattern,
      required: false,
    },
  ];
  return (
    <form
      className="max-w-3xl rounded-[14px] bg-white p-5 sm:p-7"
      onSubmit={(event) => {
        event.preventDefault();
        if (
          !save.isPending &&
          !preview.error &&
          (bill || (customer && selectedTariff))
        )
          save.mutate(new FormData(event.currentTarget));
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {!bill && (
          <>
            <CustomerPicker customer={customer} onSelect={setCustomer} />
            <label className="block text-sm font-medium">
              Billing month
              <select
                name="month"
                required
                defaultValue=""
                className={fieldClass}
              >
                <option value="">Select a month</option>
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (month) => (
                    <option value={month} key={month}>
                      {billingMonth(month)}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Billing year
              <input
                name="year"
                type="number"
                required
                min={2000}
                max={9999}
                className={fieldClass}
              />
            </label>
          </>
        )}
        {fields.map(({ label, value, setValue, required, pattern }) => (
          <label key={label} className="block text-sm font-medium">
            {label}
            <input
              className={fieldClass}
              inputMode="decimal"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              required={required}
              pattern={pattern}
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">
            Electricity tariff
            <select
              className={fieldClass}
              value={tariffId}
              required={!bill}
              onChange={(event) => setTariffId(event.target.value)}
            >
              <option value="">
                {bill
                  ? `Keep issued rate (${bill.ratePerUnit} ${bill.currency}/kWh)`
                  : "Select a tariff"}
              </option>
              {choices.map((tariff) => (
                <option key={tariff.id} value={tariff.id}>
                  {tariff.name} · {tariff.ratePerUnit} {tariff.currency}/kWh
                </option>
              ))}
            </select>
          </label>
          {tariffs.isPending && (
            <output className="mt-2 block text-sm text-[#647980]">
              Loading tariffs…
            </output>
          )}
          {tariffs.isError && (
            <BillingError
              message={`Could not load tariffs. ${tariffs.error.message}`}
              retry={() => void tariffs.refetch()}
            />
          )}
          {tariffs.isSuccess && choices.length === 0 && (
            <p className="mt-2 text-sm text-[#647980]">
              No active tariffs{bill ? " for this currency" : ""}.{" "}
              <Link
                href="/admin/tariffs"
                className="font-semibold text-[#147f73] hover:underline"
              >
                Manage tariffs
              </Link>
            </p>
          )}
        </div>
        {!bill && (
          <label className="block text-sm font-medium">
            Issue date
            <input
              type="date"
              name="issueDate"
              className={fieldClass}
              required
              value={issueDate}
              onChange={(event) => setIssueDate(event.target.value)}
            />
          </label>
        )}
        <label className="block text-sm font-medium">
          Due date
          <input
            type="date"
            name="dueDate"
            className={fieldClass}
            required
            min={issueDate || undefined}
            defaultValue={bill?.dueDate.slice(0, 10)}
          />
        </label>
      </div>
      <output className="mt-6 grid gap-4 rounded-xl bg-[#edf3f0] p-4 sm:grid-cols-2">
        <span className="text-sm">
          Consumption{" "}
          <strong className="block text-lg">
            {preview.units === null ? "—" : `${preview.units} kWh`}
          </strong>
        </span>
        <span className="text-sm">
          Total payable{" "}
          <strong className="block text-lg">
            {preview.total === null ? "—" : `${preview.total} ${currency}`}
          </strong>
        </span>
        {previous && current && preview.error && (
          <span className="text-sm text-[#8d302a] sm:col-span-2">
            {preview.error}
          </span>
        )}
      </output>
      {save.error && (
        <div className="mt-4">
          <BillingError message={save.error.message} />
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button
          type="submit"
          size="lg"
          disabled={
            save.isPending ||
            !!preview.error ||
            (!bill && (!customer || !selectedTariff))
          }
          className="bg-[#147f73] px-4 text-white hover:bg-[#116a61]"
        >
          {save.isPending ? "Saving…" : bill ? "Save changes" : "Generate Bill"}
        </Button>
        {onDone && (
          <Button
            variant="outline"
            size="lg"
            onClick={onDone}
            disabled={save.isPending}
          >
            Cancel editing
          </Button>
        )}
      </div>
    </form>
  );
}

export function GenerateBillPage() {
  return (
    <BillingPage admin title="Electricity bills">
      <Link
        href="/admin/bills"
        className="text-sm font-semibold text-[#147f73] hover:underline"
      >
        Back to electricity bills
      </Link>
      <h1 className="my-5 text-2xl font-bold">Generate electricity bill</h1>
      <BillForm />
    </BillingPage>
  );
}
