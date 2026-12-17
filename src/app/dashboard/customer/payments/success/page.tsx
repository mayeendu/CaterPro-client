import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/components/payments/PaymentResult";

export const metadata: Metadata = { title: "Payment" };
export const instant = false;

export default function PaymentSuccessPage() {
  return (
    <div className="py-6">
      <Suspense>
        <PaymentResult />
      </Suspense>
    </div>
  );
}
