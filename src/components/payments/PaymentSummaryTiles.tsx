"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatBDT, pluralize } from "@/lib/format";
import type { ApiResponse } from "@/types/catalog";
import type { PaymentSummary } from "@/types/payments";

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">{value}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

export function usePaymentSummary() {
  return useQuery({
    queryKey: ["payments", "summary"],
    queryFn: () => api<ApiResponse<PaymentSummary>>("/api/payments/summary").then((r) => r.data),
    refetchInterval: 60_000,
  });
}

// Headline money figures for managers (their bookings) and admins (the whole platform).
export function PaymentSummaryTiles({ scope }: { scope: "manager" | "admin" }) {
  const summary = usePaymentSummary();
  if (summary.isPending) {
    return (
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[6.5rem] rounded-xl" />
        ))}
      </div>
    );
  }
  if (!summary.data) return null;
  const s = summary.data;
  return (
    <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tile
        label={scope === "admin" ? "Platform revenue" : "Revenue received"}
        value={formatBDT(s.paid.amount)}
        note={`from ${pluralize(s.paid.count, "payment")}`}
      />
      <Tile label="Awaiting payment" value={formatBDT(s.awaiting.amount)} note={`${pluralize(s.awaiting.count, "completed event")} unpaid`} />
      <Tile label="Refunded" value={formatBDT(s.refunded.amount)} note={pluralize(s.refunded.count, "payment")} />
      <Tile
        label="Unsuccessful attempts"
        value={s.failed.count.toLocaleString("en-IN")}
        note={s.pending.count ? `${s.pending.count} checkout open now` : "No checkout open now"}
      />
    </div>
  );
}
