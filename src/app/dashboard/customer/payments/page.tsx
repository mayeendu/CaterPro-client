import type { Metadata } from "next";
import { Suspense } from "react";
import { TransactionsBoard } from "@/components/payments/TransactionsBoard";

export const metadata: Metadata = { title: "Payment history" };
export const instant = false;

export default function CustomerPaymentsPage() {
  return (
    <Suspense>
      <TransactionsBoard mode="customer" />
    </Suspense>
  );
}
