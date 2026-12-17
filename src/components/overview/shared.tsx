"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/StatusBadges";
import { BarList } from "@/components/charts/BarList";
import { ChartCard } from "@/components/charts/ChartCard";
import { RevenueChart, monthLabel } from "@/components/charts/RevenueChart";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import { STATUS_LABELS } from "@/types/bookings";
import type { ApiResponse } from "@/types/catalog";
import type { MonthRevenue, PopularPackage, RecentBooking, StatusCount } from "@/types/stats";

// The overview numbers for whoever is signed in. Booking and payment changes invalidate ["stats"].
export function useOverview<T>() {
  return useQuery({
    queryKey: ["stats", "overview"],
    queryFn: () => api<ApiResponse<T>>("/api/stats/overview").then((r) => r.data),
    refetchInterval: 60_000,
  });
}

export function OverviewSkeleton({ tiles = 6, charts = true }: { tiles?: number; charts?: boolean }) {
  return (
    <>
      <div className={`mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 ${tiles === 5 ? "xl:grid-cols-5" : "xl:grid-cols-6"}`}>
        {Array.from({ length: tiles }, (_, i) => (
          <Skeleton key={i} className="h-[6.5rem] rounded-xl" />
        ))}
      </div>
      {charts ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <Skeleton className="h-96 rounded-xl" />
      )}
    </>
  );
}

export function RevenueCard({ data, title = "Revenue by month" }: { data: MonthRevenue[]; title?: string }) {
  const total = data.reduce((n, d) => n + d.amount, 0);
  return (
    <ChartCard
      title={title}
      description={`Payments received over the last 12 months: ${formatBDT(total)}`}
      rows={data}
      empty={total === 0 ? "No payments in the last 12 months yet." : undefined}
      columns={[
        { label: "Month", value: (r) => monthLabel(r.month, true) },
        { label: "Payments", value: (r) => r.payments, numeric: true },
        { label: "Revenue", value: (r) => formatBDT(r.amount), numeric: true },
      ]}
    >
      <RevenueChart data={data} />
    </ChartCard>
  );
}

export function StatusCard({ data }: { data: StatusCount[] }) {
  const total = data.reduce((n, d) => n + d.count, 0);
  return (
    <ChartCard
      title="Bookings by status"
      description={`Where all ${pluralize(total, "booking")} stand now`}
      rows={data}
      empty={total === 0 ? "No bookings yet." : undefined}
      columns={[
        { label: "Status", value: (r) => STATUS_LABELS[r.status] },
        { label: "Bookings", value: (r) => r.count, numeric: true },
        { label: "Share", value: (r) => `${Math.round((r.count / Math.max(1, total)) * 100)}%`, numeric: true },
      ]}
    >
      <BarList
        rows={data.map((d) => ({ label: STATUS_LABELS[d.status], value: d.count }))}
        describe={(r) => `${r.label}: ${pluralize(r.value, "booking")}, ${Math.round((r.value / Math.max(1, total)) * 100)}%`}
      />
    </ChartCard>
  );
}

export function PopularCard({ data, packageHref }: { data: PopularPackage[]; packageHref?: (id: string) => string }) {
  return (
    <ChartCard
      title="Most booked packages"
      description="Bookings per package, not counting cancelled or rejected requests"
      rows={data}
      empty={data.length === 0 ? "No bookings yet." : undefined}
      columns={[
        { label: "Package", value: (r) => (packageHref ? <Link href={packageHref(r.packageId)} className="text-leaf hover:underline">{r.name}</Link> : r.name) },
        { label: "Bookings", value: (r) => r.bookings, numeric: true },
        { label: "Guests", value: (r) => r.guests.toLocaleString("en-IN"), numeric: true },
      ]}
    >
      <BarList
        rows={data.map((d) => ({ label: d.name, value: d.bookings }))}
        describe={(r) => `${r.label}: ${pluralize(r.value, "booking")}`}
      />
    </ChartCard>
  );
}

export function BookingRows({
  title,
  items,
  hrefFor,
  showCustomer,
  empty,
  action,
}: {
  title: string;
  items: RecentBooking[];
  hrefFor?: (id: string) => string;
  showCustomer?: boolean;
  empty: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-white p-5" aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg text-leaf">{title}</h2>
        {action}
      </div>
      {items.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">{empty}</div>
      ) : (
        <ul className="divide-y">
          {items.map((b) => {
            const name = showCustomer ? (b.customer?.name ?? "Customer") : b.packageSnapshot.name;
            return (
              <li key={b._id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  {hrefFor ? (
                    <Link href={hrefFor(b._id)} className="font-medium text-ink hover:text-leaf hover:underline">
                      {name}
                    </Link>
                  ) : (
                    <p className="font-medium text-ink">{name}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    {showCustomer ? `${b.packageSnapshot.name}, ` : ""}
                    {b.eventType} on {formatEventDate(b.eventDate)}, {pluralize(b.guestCount, "guest")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <BookingStatusBadge status={b.status} />
                  <PaymentStatusBadge status={b.paymentStatus} bookingStatus={b.status} />
                  <span className="font-semibold tabular-nums">{formatBDT(b.totalAmount)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
