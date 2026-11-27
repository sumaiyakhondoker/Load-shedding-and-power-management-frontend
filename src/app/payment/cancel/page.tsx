import type { Metadata } from "next";
import PaymentCancelClient from "./cancel-client";

export const metadata: Metadata = {
  title: "Checkout ended | Gridline",
  description: "Return to payment history after leaving Stripe checkout.",
};
export default function PaymentCancelPage() {
  return <PaymentCancelClient />;
}
