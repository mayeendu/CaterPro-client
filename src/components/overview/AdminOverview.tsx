"use client";

import Link from "next/link";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatTile } from "@/components/dashboard/StatTile";
import { BarList } from "@/components/charts/BarList";
import { ChartCard } from "@/components/charts/ChartCard";
import { QueryError } from "@/components/shared/QueryError";
import { formatBDT, pluralize } from "@/lib/format";
import type { AdminOverview as Data } from "@/types/stats";
import { BookingRows, OverviewSkeleton, PopularCard, RevenueCard, StatusCard, useOverview } from "./shared";

const n = (v: number) => v.toLocaleString("en-IN");

export function AdminOverview() {
  const q = useOverview<Data>();
  const header = <PageHeader title="Platform overview" description="Everything happening on CaterPro right now." />;
  if (q.isPending) return <>{header}<OverviewSkeleton /></>;
  if (q.isError) return <>{header}<QueryError error={q.error} retry={() => q.refetch()} /></>;
  const { totals, awaiting, perManager } = q.data;

  return (
    <>
      {header}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Registered customers" value={n(totals.customers)} href="/dashboard/admin/customers" />
        <StatTile label="Catering managers" value={n(totals.managers)} note={`${n(totals.activeManagers)} active`} href="/dashboard/admin/managers" />
        <StatTile label="Catering packages" value={n(totals.packages)} href="/dashboard/admin/packages" />
        <StatTile label="Total bookings" value={n(totals.bookings)} note={`${n(totals.active)} in progress`} href="/dashboard/admin/bookings" />
        <StatTile label="Completed events" value={n(totals.completed)} note={`${n(awaiting.count)} awaiting payment`} />
        <StatTile label="Revenue received" value={formatBDT(totals.revenue)} note={pluralize(totals.successfulTransactions, "payment")} href="/dashboard/admin/transactions" />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <RevenueCard data={q.data.monthlyRevenue} title="Platform revenue by month" />
        <ChartCard
          title="Bookings per caterer"
          description="Top caterers by number of bookings"
          rows={perManager}
          empty={perManager.length === 0 ? "No bookings yet." : undefined}
          columns={[
            { label: "Caterer", value: (r) => r.name },
            { label: "Bookings", value: (r) => r.bookings, numeric: true },
            { label: "Completed", value: (r) => r.completed, numeric: true },
          ]}
        >
          <BarList
            rows={perManager.map((m) => ({ label: m.name, value: m.bookings }))}
            describe={(r) => `${r.label}: ${pluralize(r.value, "booking")}`}
          />
        </ChartCard>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <StatusCard data={q.data.statusDistribution} />
        <PopularCard data={q.data.popularPackages} packageHref={(id) => `/packages/${id}`} />
      </div>

      {awaiting.count > 0 && (
        <p className="mb-6 rounded-xl border border-brass/40 bg-brass/10 p-4 text-ink">
          {pluralize(awaiting.count, "completed event")} still {awaiting.count === 1 ? "owes" : "owe"} {formatBDT(awaiting.amount)}.{" "}
          <Link href="/dashboard/admin/transactions?view=awaiting" className="text-leaf underline">
            See which
          </Link>
        </p>
      )}

      <BookingRows
        title="Latest bookings"
        items={q.data.recent}
        showCustomer
        hrefFor={(id) => `/dashboard/admin/bookings/${id}`}
        action={
          <Link href="/dashboard/admin/bookings" className="text-sm text-leaf hover:underline">
            All bookings
          </Link>
        }
        empty="No bookings on the platform yet."
      />
    </>
  );
}
