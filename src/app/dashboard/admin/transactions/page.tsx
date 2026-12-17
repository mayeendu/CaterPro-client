import type { Metadata } from "next";
import { Suspense } from "react";
import { TransactionsBoard } from "@/components/payments/TransactionsBoard";

export const metadata: Metadata = { title: "Transactions" };
export const instant = false;

export default function AdminTransactionsPage() {
  return (
    <Suspense>
      <TransactionsBoard mode="admin" />
    </Suspense>
  );
}
