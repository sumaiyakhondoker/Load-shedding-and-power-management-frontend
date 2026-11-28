import { ApiError, apiGet } from "@/lib/api-client";
import type { PaginationMeta, Payment } from "@/lib/types";

export const billStatuses = ["UNPAID", "OVERDUE", "PAID", "CANCELLED"] as const;
type BillStatus = (typeof billStatuses)[number];

export type ElectricityBill = {
  id: string;
  billNumber: string;
  customerId: string;
  tariffId?: string | null;
  billingMonth: number;
  billingYear: number;
  previousMeterReading: string;
  currentMeterReading: string;
  consumedUnits: string;
  ratePerUnit: string;
  additionalCharges: string;
  totalAmount: string;
  currency: string;
  issueDate: string;
  dueDate: string;
  status: BillStatus;
};

export type BillList = {
  bills: (ElectricityBill & {
    customer: { id: string; name: string; email: string };
  })[];
  meta: PaginationMeta;
};

export type BillDetails = ElectricityBill & {
  payments: Pick<Payment, "id" | "status" | "amount" | "createdAt">[];
};

export type ElectricityTariff = {
  id: string;
  name: string;
  ratePerUnit: string;
  currency: "USD" | "BDT";
  isActive: boolean;
};

export function fetchTariffs(signal: AbortSignal, activeOnly = false) {
  return apiGet<ElectricityTariff[]>(
    activeOnly ? "/api/v1/tariffs?isActive=true" : "/api/v1/tariffs",
    { signal },
  );
}

export const paymentStatuses = [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
] as const;

export async function fetchPayments(
  params: URLSearchParams,
  signal: AbortSignal,
) {
  try {
    return await apiGet<{ payments: Payment[]; meta: PaginationMeta }>(
      `/api/v1/payments?${params}`,
      { signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) },
    );
  } catch (error) {
    if (error instanceof ApiError && error.status >= 500) {
      throw new ApiError(
        `The payment service returned an error (HTTP ${error.status}).`,
        error.status,
      );
    }
    throw error;
  }
}

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-BD", {
  month: "long",
  timeZone: "UTC",
});

export function billingMonth(month: number) {
  return monthFormat.format(new Date(Date.UTC(2000, month - 1, 1)));
}

export function billingPeriod(bill: ElectricityBill) {
  return `${billingMonth(bill.billingMonth)} ${bill.billingYear}`;
}

export function billingDate(date: string) {
  return dateFormat.format(new Date(date));
}

export function billingAmount(amount: string | number, currency: string) {
  return new Intl.NumberFormat("en-BD", { style: "currency", currency }).format(
    Number(amount),
  );
}

export function isPayable(bill: ElectricityBill) {
  return bill.status === "UNPAID" || bill.status === "OVERDUE";
}

export const readingPattern = "(0|[1-9][0-9]{0,11})([.][0-9]{1,2})?";
export const ratePattern = "(0|[1-9][0-9]{0,7})([.][0-9]{1,4})?";
export const chargesPattern = "(0|[1-9][0-9]{0,9})([.][0-9]{1,2})?";

function scaledDecimal(value: string, places: number) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole + fraction.padEnd(places, "0"));
}

export function calculateBill(
  previous: string,
  current: string,
  rate: string,
  charges: string,
) {
  const matches = (value: string, pattern: string) =>
    new RegExp(`^${pattern}$`).test(value);
  if (!matches(previous, readingPattern) || !matches(current, readingPattern)) {
    return {
      units: null,
      total: null,
      error: "Enter both meter readings with up to two decimal places.",
    };
  }

  const units = scaledDecimal(current, 2) - scaledDecimal(previous, 2);
  if (units < 0) {
    return {
      units: null,
      total: null,
      error: "The current meter reading must be at least the previous reading.",
    };
  }

  const consumption = Number(units) / 100;
  if (
    !matches(rate, ratePattern) ||
    Number(rate) <= 0 ||
    !matches(charges, chargesPattern)
  ) {
    return {
      units: consumption,
      total: null,
      error: "Enter a positive rate per unit and valid additional charges.",
    };
  }

  // Readings and charges have two decimal places. Rates have four.
  // Round the product to cents using the backend's half-up rule.
  const totalCents =
    (units * scaledDecimal(rate, 4) + BigInt(5000)) / BigInt(10000) +
    scaledDecimal(charges, 2);
  if (totalCents <= 0 || totalCents > 99999999) {
    return {
      units: consumption,
      total: null,
      error: "The payable amount must be between 0.01 and 999,999.99.",
    };
  }
  return {
    units: consumption,
    total: (Number(totalCents) / 100).toFixed(2),
    error: null,
  };
}
