"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import type { ApiResponse } from "@/types/catalog";
import { methodLabel, type Transaction } from "@/types/payments";
import { TransactionStatusBadge } from "./TransactionStatusBadge";

type Viewer = "customer" | "manager" | "admin";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export function TransactionDetailsDialog({
  id,
  viewer,
  onOpenChange,
}: {
  id: string | null;
  viewer: Viewer;
  onOpenChange: (open: boolean) => void;
}) {
  const query = useQuery({
    queryKey: ["payments", "detail", id],
    queryFn: () => api<ApiResponse<Transaction>>(`/api/payments/${id}`).then((r) => r.data),
    enabled: id !== null,
  });
  const tx = query.data;
  const bookingHref =
    tx && viewer !== "admin" ? `/dashboard/${viewer}/bookings/${tx.bookingId}` : null;

  return (
    <Dialog open={id !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-leaf">Transaction details</DialogTitle>
          <DialogDescription>{tx ? tx.transactionId : "Loading…"}</DialogDescription>
        </DialogHeader>
        {query.isPending ? (
          <Skeleton className="h-72 rounded-lg" />
        ) : query.isError ? (
          <QueryError error={query.error} retry={() => query.refetch()} />
        ) : tx ? (
          <>
            <div className="flex items-baseline justify-between gap-3 rounded-lg bg-mist/60 p-4">
              <p className="text-2xl font-semibold tabular-nums">{formatBDT(tx.amount)}</p>
              <TransactionStatusBadge status={tx.status} />
            </div>
            <dl className="divide-y">
              <Row label="Package">{tx.packageName}</Row>
              {tx.booking && (
                <Row label="Event">
                  {tx.booking.eventType}, {formatEventDate(tx.booking.eventDate)}, {pluralize(tx.booking.guestCount, "guest")}
                </Row>
              )}
              {viewer !== "customer" && tx.customer && (
                <Row label="Customer">
                  {tx.customer.name}
                  {tx.customer.email && <span className="block text-muted-foreground">{tx.customer.email}</span>}
                </Row>
              )}
              {viewer === "admin" && tx.manager && <Row label="Caterer">{tx.manager.name}</Row>}
              <Row label="Method">{methodLabel(tx.method)}</Row>
              <Row label="Started">{formatDateTime(tx.createdAt)}</Row>
              {tx.paidAt && <Row label="Paid">{formatDateTime(tx.paidAt)}</Row>}
              {tx.refundedAt && <Row label="Refunded">{formatDateTime(tx.refundedAt)}</Row>}
              {tx.failureReason && <Row label="Note">{tx.failureReason}</Row>}
              {viewer !== "customer" && tx.paymentIntentId && (
                <Row label="Stripe payment">
                  <span className="font-mono text-xs">{tx.paymentIntentId}</span>
                </Row>
              )}
            </dl>
            {bookingHref && (
              <Link href={bookingHref} className={buttonVariants({ variant: "outline", className: "h-10 w-full" })}>
                View the booking
              </Link>
            )}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
