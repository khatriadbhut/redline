import type { Metadata } from "next";
import { MyBill } from "@/components/bill/MyBill";

export const metadata: Metadata = { title: "Your bill", robots: { index: false } };

export default function BillPage() {
  return <MyBill />;
}
