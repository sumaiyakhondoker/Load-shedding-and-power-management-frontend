import { BillList } from "@/components/billing/bill-list";

export const instant = false;

export default function CustomerBillsPage() {
  return <BillList admin={false} />;
}
