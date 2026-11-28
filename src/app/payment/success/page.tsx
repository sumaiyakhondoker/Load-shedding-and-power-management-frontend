import type { Metadata } from "next";
import { PaymentReturn } from "@/components/billing/payment-return";

export const metadata: Metadata = {
  title: "Payment status | Gridline",
  description: "Check the verified status of a Gridline payment.",
};
export default function PaymentSuccessPage() {
  return <PaymentReturn />;
}
