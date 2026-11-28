import type { Metadata } from "next";
import { PaymentReturn } from "@/components/billing/payment-return";

export const metadata: Metadata = {
  title: "Checkout ended | Gridline",
  description: "Return to payment history after leaving Stripe checkout.",
};
export default function PaymentCancelPage() {
  return <PaymentReturn cancelled />;
}
