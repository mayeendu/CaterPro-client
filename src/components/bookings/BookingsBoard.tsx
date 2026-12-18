"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays, ClipboardList, Flag, MapPin, Search, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiResponse, Paginated } from "@/types/catalog";
import { TRANSITION_ACTIONS, type BookingStatus, type BookingSummary } from "@/types/bookings";
import { usePayBooking } from "@/components/payments/usePayBooking";
import { AdminBookingFilters, EMPTY_FILTERS, type AdminFilterValues } from "./AdminBookingFilters";
import { BookingActionDialog, type PendingAction } from "./BookingActionDialog";

const ACTIVE: BookingStatus[] = ["pending", "confirmed", "preparation", "in_progress"];
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadges";

type Mode = "customer" | "requests" | "events" | "admin";
type Tab = { key: string; label: string; status?: string; awaitingPayment?: boolean; issues?: "open"; sort?: string };

const CONFIG: Record<Mode, { title: string; description: string; tabs: Tab[]; searchLabel: string; detailBase: string }> = {
  customer: {
    title: "My bookings",
    description: "Track each request from confirmation to the day of your event. Payment opens once the event is completed.",
    searchLabel: "Search by package name",
    detailBase: "/dashboard/customer/bookings",
    tabs: [
      { key: "all", label: "All" },
      { key: "pending", label: "Pending", status: "pending" },
      { key: "active", label: "Confirmed", status: "confirmed,preparation,in_progress", sort: "event_asc" },
      { key: "pay", label: "Awaiting payment", awaitingPayment: true },
      { key: "completed", label: "Completed", status: "completed" },
      { key: "closed", label: "Cancelled or rejected", status: "cancelled,rejected" },
    ],
  },
  requests: {
    title: "Booking requests",
    description: "Requests from customers for your packages. Accept the ones you can cater; prices are fixed by your package.",
    searchLabel: "Search by customer or package",
    detailBase: "/dashboard/manager/bookings",
    tabs: [
      { key: "pending", label: "Waiting for you", status: "pending", sort: "event_asc" },
      { key: "rejected", label: "Rejected", status: "rejected" },
      { key: "cancelled", label: "Cancelled", status: "cancelled" },
      { key: "all", label: "All requests" },
    ],
  },
  admin: {
    title: "All bookings",
    description: "Every booking on CaterPro. Open a reported booking to reply to the report, or cancel a fraudulent booking.",
    searchLabel: "Search by customer name",
    detailBase: "/dashboard/admin/bookings",
    tabs: [
      { key: "all", label: "All" },
      { key: "pending", label: "Pending", status: "pending" },
      { key: "active", label: "In progress", status: "confirmed,preparation,in_progress", sort: "event_asc" },
      { key: "pay", label: "Awaiting payment", awaitingPayment: true },
      { key: "completed", label: "Completed", status: "completed" },
      { key: "closed", label: "Cancelled or rejected", status: "cancelled,rejected" },
      { key: "reported", label: "Reported problems", issues: "open" },
    ],
  },
  events: {
    title: "Confirmed events",
    description: "Move each event through preparation and service. Marking it completed opens payment for the customer.",
    searchLabel: "Search by customer or package",
    detailBase: "/dashboard/manager/bookings",
    tabs: [
      { key: "upcoming", label: "Upcoming", status: "confirmed,preparation", sort: "event_asc" },
      { key: "ongoing", label: "In progress", status: "in_progress", sort: "event_asc" },
      { key: "completed", label: "Completed", status: "completed", sort: "event_desc" },
    ],
  },
};

const NEXT_STEP: Partial<Record<BookingStatus, BookingStatus>> = {
  confirmed: "preparation",
  preparation: "in_progress",
  in_progress: "completed",
};

export function BookingsBoard({ mode, initialManager = "", initialSearch = "" }: { mode: Mode; initialManager?: string; initialSearch?: string }) {
  const config = CONFIG[mode];
  const [tabKey, setTabKey] = useState(config.tabs[0].key);
  const [search, setSearch] = useState(initialSearch);
  const [filters, setFilters] = useState<AdminFilterValues>({ ...EMPTY_FILTERS, manager: initialManager });
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const debounced = useDebouncedValue(search.trim());
  const pay = usePayBooking();
  const tab = config.tabs.find((t) => t.key === tabKey) ?? config.tabs[0];

  const params = new URLSearchParams({ page: String(page), limit: "10", sort: tab.sort ?? "newest" });
  if (tab.status) params.set("status", tab.status);
  else if (mode === "events") params.set("status", "confirmed,preparation,in_progress,completed");
  if (tab.awaitingPayment) params.set("awaitingPayment", "true");
  if (tab.issues) params.set("issues", tab.issues);
  if (debounced) params.set("search", debounced);
  if (mode === "admin") {
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  }

  const list = useQuery({
    queryKey: ["bookings", "list", mode, params.toString()],
    queryFn: () => api<ApiResponse<Paginated<BookingSummary>>>(`/api/bookings?${params}`).then((r) => r.data),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
  const data = list.data;

  return (
    <>
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          mode === "customer" ? (
            <Link href="/dashboard/customer/packages" className={buttonVariants({ className: "h-10 px-4" })}>
              Book a package
            </Link>
          ) : undefined
        }
      />

      {mode === "admin" && (
        <AdminBookingFilters
          value={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
        />
      )}

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter bookings" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {config.tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={t.key === tab.key}
              onClick={() => {
                setTabKey(t.key);
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                t.key === tab.key ? "border-leaf bg-leaf text-white" : "bg-white text-ink/80 hover:border-leaf/40"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={config.searchLabel}
            aria-label={config.searchLabel}
            className="h-10 bg-white pl-9"
          />
        </div>
      </div>

      {list.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : list.isError ? (
        <QueryError error={list.error} retry={() => list.refetch()} />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={debounced ? Search : ClipboardList}
          title={debounced ? "No bookings match your search" : "Nothing here yet"}
          description={
            debounced
              ? "Try another name, or clear the search."
              : mode === "customer"
                ? "When you send a booking request, it shows up here with its status."
                : mode === "admin"
                  ? tab.issues
                    ? "No open reports. When a customer or caterer reports a problem, the booking appears here."
                    : "No bookings match these filters."
                  : mode === "requests"
                  ? "New requests from customers appear here. You'll also get a notification."
                  : "Accepted bookings appear here so you can track them to completion."
          }
          action={
            mode === "customer" && !debounced ? (
              <Link href="/dashboard/customer/packages" className={buttonVariants({ className: "h-10 px-4" })}>
                Explore packages
              </Link>
            ) : undefined
          }
        />
      ) : data ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
            {pluralize(data.total, "booking")}
          </p>
          <ul className={cn("space-y-3 transition-opacity", list.isPlaceholderData && "opacity-60")}>
            {data.items.map((b) => {
              const next = NEXT_STEP[b.status];
              const detail = `${config.detailBase}/${b._id}`;
              return (
                <li key={b._id} className="flex flex-col gap-4 rounded-xl border bg-white p-4 md:flex-row md:items-center">
                  <div className="relative hidden size-20 shrink-0 overflow-hidden rounded-lg bg-mist sm:block">
                    {b.packageSnapshot.image && <RemoteImage src={b.packageSnapshot.image} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={detail} className="font-semibold text-ink hover:text-leaf hover:underline">
                        {mode === "customer" ? b.packageSnapshot.name : (b.customer?.name ?? "Customer")}
                      </Link>
                      <BookingStatusBadge status={b.status} />
                      <PaymentStatusBadge status={b.paymentStatus} bookingStatus={b.status} />
                      {b.issues?.some((i) => i.status === "open") && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-pomegranate/10 px-2 py-0.5 text-xs font-medium text-pomegranate">
                          <Flag className="size-3" aria-hidden="true" /> {mode === "admin" ? "Problem reported" : "You reported a problem"}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {b.eventType}
                      {mode !== "customer" && <>, {b.packageSnapshot.name}</>}
                      {mode === "admin" && b.manager && <>, by {b.manager.name}</>}
                    </p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/85">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-4 text-brass" aria-hidden="true" /> {formatEventDate(b.eventDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="size-4 text-brass" aria-hidden="true" /> {pluralize(b.guestCount, "guest")}
                      </span>
                      {mode !== "customer" && (
                        <span className="flex min-w-0 items-center gap-1.5">
                          <MapPin className="size-4 shrink-0 text-brass" aria-hidden="true" />
                          <span className="truncate">{b.location}</span>
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-5">
                    <p className="text-lg font-semibold text-ink">{formatBDT(b.totalAmount)}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <Link href={detail} className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 px-3" })}>
                        Details
                      </Link>
                      {mode === "customer" && b.status === "pending" && (
                        <Button variant="ghost" size="sm" className="h-8 text-destructive hover:text-destructive" onClick={() => setPending({ action: "cancel", booking: b })}>
                          Cancel
                        </Button>
                      )}
                      {mode === "customer" && b.status === "completed" && (b.paymentStatus === "unpaid" || b.paymentStatus === "failed") && (
                        <Button size="sm" className="h-8 px-3" disabled={pay.isPending} onClick={() => pay.mutate(b._id)}>
                          {pay.isPending && pay.variables === b._id ? "Opening…" : "Pay now"}
                        </Button>
                      )}
                      {mode === "requests" && b.status === "pending" && (
                        <>
                          <Button variant="ghost" size="sm" className="h-8 text-destructive hover:text-destructive" onClick={() => setPending({ action: "rejected", booking: b })}>
                            Reject
                          </Button>
                          <Button size="sm" className="h-8 px-3" onClick={() => setPending({ action: "confirmed", booking: b })}>
                            Accept
                          </Button>
                        </>
                      )}
                      {mode === "admin" && ACTIVE.includes(b.status) && (
                        <Button variant="ghost" size="sm" className="h-8 text-destructive hover:text-destructive" onClick={() => setPending({ action: "cancel", booking: b, asAdmin: true })}>
                          Cancel
                        </Button>
                      )}
                      {mode === "events" && next && (
                        <Button size="sm" className="h-8 px-3" onClick={() => setPending({ action: next, booking: b })}>
                          {TRANSITION_ACTIONS[next]}
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination className="mt-6" page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      ) : null}

      <BookingActionDialog pending={pending} onClose={() => setPending(null)} />
    </>
  );
}
