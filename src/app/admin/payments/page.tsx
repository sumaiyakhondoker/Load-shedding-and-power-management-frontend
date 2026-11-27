import type { Metadata } from "next";
import AdminPaymentsClient from "./payments-client";

export const metadata: Metadata = { title: "Payments | Gridline" };

export default function AdminPaymentsPage() {
  return <AdminPaymentsClient />;
}
