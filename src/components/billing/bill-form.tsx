"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  BillingError,
  BillingPage,
  BillingPagination,
  fieldClass,
} from "@/components/billing/billing-ui";
import { Button } from "@/components/ui/button";
import { LoadingIcon } from "@/components/ui/loading-icon";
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

const readingSchema = z
  .string()
  .regex(
    new RegExp(`^${readingPattern}$`),
    "Enter a valid meter reading (up to two decimals).",
  );
const billFormSchema = z
  .object({
    customerId: z.string(),
    month: z.string(),
    year: z.string(),
    previousMeterReading: readingSchema,
    currentMeterReading: readingSchema,
    additionalCharges: z
      .string()
      .regex(
        new RegExp(`^${chargesPattern}$`),
        "Enter valid additional charges.",
      ),
    tariffId: z.string(),
    issueDate: z.string(),
    dueDate: z.iso.date("Enter a valid due date."),
  })
  .superRefine((values, context) => {
    if (
      Number(values.currentMeterReading) < Number(values.previousMeterReading)
    ) {
      context.addIssue({
        code: "custom",
        path: ["currentMeterReading"],
        message: "Current reading must be at least the previous reading.",
      });
    }
    if (values.issueDate && values.dueDate < values.issueDate) {
      context.addIssue({
        code: "custom",
        path: ["dueDate"],
        message: "Due date cannot be before the issue date.",
      });
    }
  });
type BillFormValues = z.infer<typeof billFormSchema>;

function CustomerPicker({
  value,
  onSelect,
}: {
  value: string;
  onSelect: (customerId: string) => void;
}) {
  const [page, setPage] = useState(1);
  const selectedCustomer = useRef<Customer | null>(null);
  const customers = useQuery({
    queryKey: ["admin", "billing-customers", page],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({
        role: "CUSTOMER",
        page: String(page),
        limit: "20",
      });
      return apiGet<{ users: Customer[]; meta: PaginationMeta }>(
        `/api/v1/admin/users?${params}`,
        { signal },
      );
    },
  });
  const choices = customers.data?.users ?? [];
  const retainedCustomer = selectedCustomer.current;
  const options =
    retainedCustomer &&
    value === retainedCustomer.id &&
    !choices.some(({ id }) => id === value)
      ? [retainedCustomer, ...choices]
      : choices;

  return (
    <div className="sm:col-span-2">
      <label className="block text-sm font-medium">
        Customer
        <select
          required
          className={fieldClass}
          value={value}
          onChange={(event) => {
            selectedCustomer.current =
              options.find(({ id }) => id === event.target.value) ?? null;
            onSelect(event.target.value);
          }}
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
  const form = useForm<BillFormValues>({
    resolver: zodResolver(
      billFormSchema.superRefine((values, context) => {
        if (bill) return;
        if (!z.uuid().safeParse(values.customerId).success)
          context.addIssue({
            code: "custom",
            path: ["customerId"],
            message: "Select a customer.",
          });
        if (!/^(?:[1-9]|1[0-2])$/.test(values.month))
          context.addIssue({
            code: "custom",
            path: ["month"],
            message: "Select a billing month.",
          });
        if (!/^[2-9][0-9]{3}$/.test(values.year))
          context.addIssue({
            code: "custom",
            path: ["year"],
            message: "Enter a valid billing year.",
          });
        if (!values.tariffId)
          context.addIssue({
            code: "custom",
            path: ["tariffId"],
            message: "Select an electricity tariff.",
          });
        if (!z.iso.date().safeParse(values.issueDate).success)
          context.addIssue({
            code: "custom",
            path: ["issueDate"],
            message: "Enter a valid issue date.",
          });
      }),
    ),
    defaultValues: {
      customerId: "",
      month: "",
      year: "",
      previousMeterReading: bill?.previousMeterReading ?? "",
      currentMeterReading: bill?.currentMeterReading ?? "",
      additionalCharges: bill?.additionalCharges ?? "0",
      tariffId: "",
      issueDate: bill?.issueDate.slice(0, 10) ?? "",
      dueDate: bill?.dueDate.slice(0, 10) ?? "",
    },
  });
  const [customerId, previous, current, charges, tariffId, issueDate] =
    useWatch({
      control: form.control,
      name: [
        "customerId",
        "previousMeterReading",
        "currentMeterReading",
        "additionalCharges",
        "tariffId",
        "issueDate",
      ],
    });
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
  const preview = calculateBill(previous, current, rate, charges || "0");

  function clearForm() {
    form.reset();
  }

  function closeForm() {
    clearForm();
    if (onDone) onDone();
    else router.push("/admin/bills");
  }

  const save = useMutation({
    mutationFn: (data: BillFormValues) => {
      const fields = {
        previousMeterReading: data.previousMeterReading,
        currentMeterReading: data.currentMeterReading,
        ...(selectedTariff && { tariffId: selectedTariff.id }),
        additionalCharges: data.additionalCharges,
        dueDate: data.dueDate,
      };
      return bill
        ? apiPatch<ElectricityBill>(`/api/v1/bills/${bill.id}`, fields)
        : apiPost<ElectricityBill>("/api/v1/bills", {
            ...fields,
            customerId: data.customerId,
            billingMonth: Number(data.month),
            billingYear: Number(data.year),
            issueDate: data.issueDate,
          });
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["bills"] });
      toast.success(bill ? "Bill updated" : "Electricity bill generated");
      clearForm();
      if (bill) onDone?.();
      else router.push(`/admin/bills/${saved.id}`);
    },
  });
  const fields = [
    { label: "Previous meter reading (kWh)", name: "previousMeterReading" },
    { label: "Current meter reading (kWh)", name: "currentMeterReading" },
    { label: "Additional charges", name: "additionalCharges" },
  ] as const;
  return (
    <form
      className="max-w-3xl rounded-[14px] bg-white p-5 sm:p-7"
      onSubmit={form.handleSubmit((values) => {
        if (!save.isPending && !preview.error && (bill || selectedTariff))
          save.mutate(values);
      })}
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {!bill && (
          <>
            <Controller
              control={form.control}
              name="customerId"
              render={({ field }) => (
                <CustomerPicker value={field.value} onSelect={field.onChange} />
              )}
            />
            {form.formState.errors.customerId && (
              <p className="text-sm text-[#8d302a]">
                {form.formState.errors.customerId.message}
              </p>
            )}
            <label className="block text-sm font-medium">
              Billing month
              <select
                {...form.register("month")}
                className={fieldClass}
                aria-invalid={!!form.formState.errors.month}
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
              {form.formState.errors.month && (
                <span className="block text-xs text-[#8d302a]">
                  {form.formState.errors.month.message}
                </span>
              )}
            </label>
            <label className="block text-sm font-medium">
              Billing year
              <input
                {...form.register("year")}
                type="number"
                min={2000}
                max={9999}
                className={fieldClass}
                aria-invalid={!!form.formState.errors.year}
              />
              {form.formState.errors.year && (
                <span className="block text-xs text-[#8d302a]">
                  {form.formState.errors.year.message}
                </span>
              )}
            </label>
          </>
        )}
        {fields.map(({ label, name }) => (
          <label key={label} className="block text-sm font-medium">
            {label}
            <input
              {...form.register(name)}
              className={fieldClass}
              inputMode="decimal"
              aria-invalid={!!form.formState.errors[name]}
            />
            {form.formState.errors[name] && (
              <span className="block text-xs text-[#8d302a]">
                {form.formState.errors[name]?.message}
              </span>
            )}
          </label>
        ))}
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">
            Electricity tariff
            <select
              className={fieldClass}
              {...form.register("tariffId")}
              aria-invalid={!!form.formState.errors.tariffId}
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
            {form.formState.errors.tariffId && (
              <span className="block text-xs text-[#8d302a]">
                {form.formState.errors.tariffId.message}
              </span>
            )}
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
              {...form.register("issueDate")}
              className={fieldClass}
              aria-invalid={!!form.formState.errors.issueDate}
            />
            {form.formState.errors.issueDate && (
              <span className="block text-xs text-[#8d302a]">
                {form.formState.errors.issueDate.message}
              </span>
            )}
          </label>
        )}
        <label className="block text-sm font-medium">
          Due date
          <input
            type="date"
            {...form.register("dueDate")}
            className={fieldClass}
            min={issueDate || undefined}
            aria-invalid={!!form.formState.errors.dueDate}
          />
          {form.formState.errors.dueDate && (
            <span className="block text-xs text-[#8d302a]">
              {form.formState.errors.dueDate.message}
            </span>
          )}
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
            (!bill && (!customerId || !selectedTariff))
          }
          className="bg-[#147f73] px-4 text-white hover:bg-[#116a61]"
        >
          {save.isPending && <LoadingIcon />}
          {save.isPending ? "Saving…" : bill ? "Save changes" : "Generate Bill"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={closeForm}
          disabled={save.isPending}
        >
          Cancel
        </Button>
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
