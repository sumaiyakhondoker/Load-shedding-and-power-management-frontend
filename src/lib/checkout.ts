import { apiPost } from "@/lib/api-client";

type CheckoutAttempt = {
  key: string;
  paymentId?: string;
};

export type CheckoutReference = {
  userId: string;
  billId: string;
  paymentId: string;
  sessionId: string;
};

const returnStorageKey = "gridline:checkout-return";

function attemptStorageKey(userId: string, billId: string) {
  return `gridline:checkout-attempt:${userId}:${billId}`;
}

function readStorage<T>(storage: Storage, key: string): T | null {
  const value = storage.getItem(key);
  try {
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}

export function getCheckoutAttempt(userId: string, billId: string) {
  return readStorage<CheckoutAttempt>(
    localStorage,
    attemptStorageKey(userId, billId),
  );
}

export function getCheckoutReference() {
  return readStorage<CheckoutReference>(sessionStorage, returnStorageKey);
}

export function clearCheckoutAttempt(
  userId: string,
  billId: string,
  paymentId: string,
) {
  if (getCheckoutAttempt(userId, billId)?.paymentId === paymentId) {
    localStorage.removeItem(attemptStorageKey(userId, billId));
  }
}

export async function startBillCheckout(userId: string, billId: string) {
  const storageKey = attemptStorageKey(userId, billId);
  const attempt = getCheckoutAttempt(userId, billId) ?? {
    key: crypto.randomUUID(),
  };
  localStorage.setItem(storageKey, JSON.stringify(attempt));

  const result = await apiPost<{
    paymentId: string;
    checkoutUrl: string;
    sessionId: string;
  }>(
    "/api/v1/payments/initiate",
    { billId },
    {
      headers: { "Idempotency-Key": attempt.key },
      signal: AbortSignal.timeout(20000),
    },
  );
  const url = new URL(result.checkoutUrl);
  if (
    url.origin !== "https://checkout.stripe.com" ||
    !result.paymentId ||
    !result.sessionId
  ) {
    throw new Error(
      "The payment service returned an invalid checkout reference.",
    );
  }
  localStorage.setItem(
    storageKey,
    JSON.stringify({ ...attempt, paymentId: result.paymentId }),
  );
  sessionStorage.setItem(
    returnStorageKey,
    JSON.stringify({
      userId,
      billId,
      paymentId: result.paymentId,
      sessionId: result.sessionId,
    }),
  );
  window.location.assign(url.href);
}
