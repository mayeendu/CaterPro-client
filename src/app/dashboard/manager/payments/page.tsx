import type { Metadata } from "next";
import { Suspense } from "react";
import { TransactionsBoard } from "@/components/payments/TransactionsBoard";

export const metadata: Metadata = { title: "Payments" };
export const instant = false;

export default function ManagerPaymentsPage() {
  return (
    <Suspense>
      <TransactionsBoard mode="manager" />
    </Suspense>
  );
}
