"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarClock, Receipt, Search } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { QueryError } from "@/components/shared/QueryError";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BookingSummary } from "@/types/bookings";
import type { ApiResponse, Paginated } from "@/types/catalog";
import { methodLabel, TRANSACTION_LABELS, type Transaction, type TransactionStatus } from "@/types/payments";

const FILTER_ORDER: TransactionStatus[] = ["paid", "pending", "failed", "refunded"];
import { PaymentSummaryTiles, usePaymentSummary } from "./PaymentSummaryTiles";
import { TransactionDetailsDialog } from "./TransactionDetailsDialog";
import { TransactionStatusBadge } from "./TransactionStatusBadge";

type Mode = "customer" | "manager" | "admin";
type View = "transactions" | "awaiting";

const COPY: Record<Mode, { title: string; description: string; search: string }> = {
  customer: {
    title: "Payment history",
    description: "Every payment you've made for your events, with its transaction ID.",
    search: "Search by package or transaction ID",
  },
  manager: {
    title: "Payments and revenue",
    description: "Payments for your events. Bookings are marked paid only after Stripe confirms the payment.",
    search: "Search by customer, package or transaction ID",
  },
  admin: {
    title: "Transactions",
    description: "Every payment on CaterPro, and completed events still waiting for the customer to pay.",
    search: "Search by customer, package or transaction ID",
  },
};

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        active ? "border-leaf bg-leaf text-white" : "bg-white text-ink/80 hover:border-leaf/40"
      )}
    >
      {children}
    </button>
  );
}

function CustomerTotal() {
  const summary = usePaymentSummary();
  if (!summary.data || summary.data.paid.count === 0) return null;
  return (
    <p className="mb-6 rounded-xl border bg-white p-4 text-sm">
      You&apos;ve paid <span className="font-semibold text-ink">{formatBDT(summary.data.paid.amount)}</span> across{" "}
      {pluralize(summary.data.paid.count, "booking")}.
    </p>
  );
}

function AwaitingList({ mode }: { mode: "manager" | "admin" }) {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["bookings", "list", "awaiting-payment", page],
    queryFn: () =>
      api<ApiResponse<Paginated<BookingSummary>>>(`/api/bookings?awaitingPayment=true&sort=event_desc&limit=10&page=${page}`).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
  if (list.isPending) return <Skeleton className="h-48 rounded-xl" />;
  if (list.isError) return <QueryError error={list.error} retry={() => list.refetch()} />;
  if (list.data.items.length === 0) {
    return <EmptyState icon={CalendarClock} title="No unpaid events" description="Every completed event has been paid for." />;
  }
  return (
    <>
      <ul className="divide-y rounded-xl border bg-white">
        {list.data.items.map((b) => (
          <li key={b._id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium">{b.customer?.name ?? "Customer"}</p>
              <p className="text-sm text-muted-foreground">
                {b.packageSnapshot.name}
                {mode === "admin" && b.manager && <>, by {b.manager.name}</>}. Event on {formatEventDate(b.eventDate)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p className="font-semibold tabular-nums">{formatBDT(b.totalAmount)}</p>
              {mode === "manager" && (
                <Link href={`/dashboard/manager/bookings/${b._id}`} className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 px-3" })}>
                  Booking
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Pagination className="mt-6" page={list.data.page} totalPages={list.data.totalPages} onPageChange={setPage} />
    </>
  );
}

export function TransactionsBoard({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const searchParams = useSearchParams();
  const [view, setView] = useState<View>(searchParams.get("view") === "awaiting" && mode !== "customer" ? "awaiting" : "transactions");
  const [status, setStatus] = useState<TransactionStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // Notifications link here with ?tx=<id> to open one payment straight away.
  const [openId, setOpenId] = useState<string | null>(searchParams.get("tx"));
  const debounced = useDebouncedValue(search.trim());

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status !== "all") params.set("status", status);
  if (debounced) params.set("search", debounced);

  const list = useQuery({
    queryKey: ["payments", "list", mode, params.toString()],
    queryFn: () => api<ApiResponse<Paginated<Transaction>>>(`/api/payments?${params}`).then((r) => r.data),
    placeholderData: keepPreviousData,
    enabled: view === "transactions",
    refetchInterval: 60_000,
  });
  const data = list.data;
  const showCustomer = mode !== "customer";
  // The admin table has the most columns, so it switches from cards to a table at a wider breakpoint.
  const tableAt = mode === "admin" ? "xl" : "lg";

  return (
    <>
      <PageHeader title={copy.title} description={copy.description} />
      {mode === "customer" ? <CustomerTotal /> : <PaymentSummaryTiles scope={mode} />}

      {mode !== "customer" && (
        <div role="group" aria-label="Choose list" className="mb-5 inline-flex rounded-lg border bg-white p-1">
          {(["transactions", "awaiting"] as const).map((v) => (
            <Button
              key={v}
              variant={view === v ? "default" : "ghost"}
              size="sm"
              aria-pressed={view === v}
              className="h-8 px-3"
              onClick={() => setView(v)}
            >
              {v === "transactions" ? "Transactions" : "Awaiting payment"}
            </Button>
          ))}
        </div>
      )}

      {view === "awaiting" && mode !== "customer" ? (
        <AwaitingList mode={mode} />
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div role="group" aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
              <Pill active={status === "all"} onClick={() => { setStatus("all"); setPage(1); }}>
                All
              </Pill>
              {FILTER_ORDER.map((s) => (
                <Pill key={s} active={status === s} onClick={() => { setStatus(s); setPage(1); }}>
                  {TRANSACTION_LABELS[s]}
                </Pill>
              ))}
            </div>
            <div className="relative lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder={copy.search}
                aria-label={copy.search}
                className="h-10 bg-white pl-9"
              />
            </div>
          </div>

          {list.isPending ? (
            <Skeleton className="h-72 rounded-xl" />
          ) : list.isError ? (
            <QueryError error={list.error} retry={() => list.refetch()} />
          ) : data && data.items.length === 0 ? (
            <EmptyState
              icon={debounced ? Search : Receipt}
              title={debounced || status !== "all" ? "No payments match" : "No payments yet"}
              description={
                debounced || status !== "all"
                  ? "Try another search or status."
                  : mode === "customer"
                    ? "Once an event is completed you can pay from its booking page, and the payment shows up here."
                    : "Payments appear here as customers pay for completed events."
              }
            />
          ) : data ? (
            <>
              <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
                {pluralize(data.total, "transaction")}
              </p>
              <div className={cn("overflow-hidden rounded-xl border bg-white transition-opacity", list.isPlaceholderData && "opacity-60")}>
                <div className={cn("hidden overflow-x-auto", tableAt === "xl" ? "xl:block" : "lg:block")}>
                <table className="w-full text-sm">
                  <thead className="border-b bg-mist/50 text-left text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-medium">Transaction</th>
                      {showCustomer && <th scope="col" className="px-4 py-2.5 font-medium">Customer</th>}
                      {mode === "admin" && <th scope="col" className="px-4 py-2.5 font-medium">Caterer</th>}
                      <th scope="col" className="px-4 py-2.5 font-medium">Package</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Method</th>
                      <th scope="col" className="px-4 py-2.5 text-right font-medium">Amount</th>
                      <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                      <th scope="col" className="px-4 py-2.5"><span className="sr-only">Details</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.items.map((t) => (
                      <tr key={t._id} className="align-top">
                        <td className="px-4 py-3">
                          <span className="font-medium whitespace-nowrap">{t.transactionId}</span>
                          <span className="block text-xs text-muted-foreground">{formatDateTime(t.paidAt ?? t.createdAt)}</span>
                        </td>
                        {showCustomer && <td className="px-4 py-3">{t.customer?.name}</td>}
                        {mode === "admin" && <td className="px-4 py-3">{t.manager?.name}</td>}
                        <td className="px-4 py-3">{t.packageName}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{methodLabel(t.method)}</td>
                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatBDT(t.amount)}</td>
                        <td className="px-4 py-3"><TransactionStatusBadge status={t.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="outline" size="sm" className="h-8 px-3" onClick={() => setOpenId(t._id)}>
                            Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                <ul className={cn("divide-y", tableAt === "xl" ? "xl:hidden" : "lg:hidden")}>
                  {data.items.map((t) => (
                    <li key={t._id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(t._id)}
                        className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-mist/40 focus-visible:bg-mist/40 focus-visible:outline-none"
                      >
                        <span className="min-w-0">
                          <span className="block font-medium">{showCustomer ? t.customer?.name : t.packageName}</span>
                          <span className="block text-sm text-muted-foreground">
                            {showCustomer && <>{t.packageName}{mode === "admin" && t.manager && <>, by {t.manager.name}</>}. </>}
                            {t.transactionId}
                          </span>
                          <span className="block text-xs text-muted-foreground">{formatDateTime(t.paidAt ?? t.createdAt)}</span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <span className="font-semibold tabular-nums">{formatBDT(t.amount)}</span>
                          <TransactionStatusBadge status={t.status} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <Pagination className="mt-6" page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
            </>
          ) : null}
        </>
      )}

      <TransactionDetailsDialog id={openId} viewer={mode} onOpenChange={(open) => !open && setOpenId(null)} />
    </>
  );
}
