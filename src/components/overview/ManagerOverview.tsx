"use client";

import Link from "next/link";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatTile } from "@/components/dashboard/StatTile";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { formatBDT, pluralize } from "@/lib/format";
import type { ManagerOverview as Data } from "@/types/stats";
import { BookingRows, OverviewSkeleton, PopularCard, RevenueCard, StatusCard, useOverview } from "./shared";

const n = (v: number) => v.toLocaleString("en-IN");

export function ManagerOverview() {
  const q = useOverview<Data>();
  const header = (
    <PageHeader
      title="Overview"
      description="Your packages, requests, events and revenue."
      actions={
        <Link href="/dashboard/manager/packages/new" className={buttonVariants({ className: "h-10 px-4" })}>
          New package
        </Link>
      }
    />
  );
  if (q.isPending) return <>{header}<OverviewSkeleton /></>;
  if (q.isError) return <>{header}<QueryError error={q.error} retry={() => q.refetch()} /></>;
  const { totals, awaiting } = q.data;

  return (
    <>
      {header}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Catering packages" value={n(totals.packages)} href="/dashboard/manager/packages" />
        <StatTile label="Booking requests" value={n(totals.bookingRequests)} note={`${n(totals.pending)} waiting for you`} href="/dashboard/manager/bookings" />
        <StatTile label="Confirmed bookings" value={n(totals.confirmed)} note="Upcoming or in progress" href="/dashboard/manager/events" />
        <StatTile label="Completed events" value={n(totals.completed)} />
        <StatTile label="Total revenue" value={formatBDT(totals.revenue)} />
        <StatTile
          label="Awaiting payment"
          value={n(awaiting.count)}
          note={awaiting.count ? `${formatBDT(awaiting.amount)} due` : "Nothing due"}
          href="/dashboard/manager/payments"
        />
      </div>

      <h2 className="mb-3 text-xl text-leaf">Payment and revenue</h2>
      <div className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <RevenueCard data={q.data.monthlyRevenue} />
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <StatTile label="Total revenue received" value={formatBDT(totals.revenue)} note="Verified by Stripe" />
          <StatTile label="Successful transactions" value={n(totals.successfulTransactions)} href="/dashboard/manager/payments" />
          <StatTile
            label="Completed, awaiting payment"
            value={formatBDT(awaiting.amount)}
            note={pluralize(awaiting.count, "event")}
            className="sm:col-span-2 lg:col-span-1"
          />
        </div>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <StatusCard data={q.data.statusDistribution} />
        <PopularCard data={q.data.popularPackages} />
      </div>

      <BookingRows
        title="Upcoming events"
        items={q.data.upcoming}
        showCustomer
        hrefFor={(id) => `/dashboard/manager/bookings/${id}`}
        action={
          <Link href="/dashboard/manager/events" className="text-sm text-leaf hover:underline">
            All events
          </Link>
        }
        empty="No upcoming events. Accepted bookings appear here."
      />
    </>
  );
}
