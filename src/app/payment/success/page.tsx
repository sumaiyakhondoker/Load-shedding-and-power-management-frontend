import type { Metadata } from "next";
import PaymentSuccessClient from "./success-client";

export const metadata: Metadata = {
  title: "Payment status | Gridline",
  description: "Check the verified status of a Gridline payment.",
};
export default function PaymentSuccessPage() {
  return <PaymentSuccessClient />;
}
