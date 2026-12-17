"use client";

import Link from "next/link";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatTile } from "@/components/dashboard/StatTile";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { formatBDT, pluralize } from "@/lib/format";
import type { CustomerOverview as Data } from "@/types/stats";
import { BookingRows, OverviewSkeleton, useOverview } from "./shared";

export function CustomerOverview({ name }: { name: string }) {
  const q = useOverview<Data>();
  const header = (
    <PageHeader
      title={`Welcome back, ${name.split(" ")[0]}`}
      description="Your catering bookings at a glance."
      actions={
        <Link href="/dashboard/customer/packages" className={buttonVariants({ className: "h-10 px-4" })}>
          Book a package
        </Link>
      }
    />
  );
  if (q.isPending) return <>{header}<OverviewSkeleton tiles={5} charts={false} /></>;
  if (q.isError) return <>{header}<QueryError error={q.error} retry={() => q.refetch()} /></>;
  const { totals, awaiting, recent } = q.data;
  const base = "/dashboard/customer/bookings";

  return (
    <>
      {header}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatTile label="Total bookings" value={totals.bookings.toLocaleString("en-IN")} href={base} />
        <StatTile label="Pending requests" value={totals.pending.toLocaleString("en-IN")} note="Waiting for the caterer" />
        <StatTile label="Confirmed bookings" value={totals.confirmed.toLocaleString("en-IN")} note="Accepted, not yet served" />
        <StatTile label="Completed events" value={totals.completed.toLocaleString("en-IN")} />
        <StatTile label="Total amount paid" value={formatBDT(totals.amountPaid)} href="/dashboard/customer/payments" className="col-span-2 sm:col-span-1" />
      </div>

      {awaiting.count > 0 && (
        <div role="status" className="mb-6 flex flex-col gap-3 rounded-xl border border-brass/40 bg-brass/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-ink">
            {pluralize(awaiting.count, "completed event")} {awaiting.count === 1 ? "is" : "are"} waiting for payment: {formatBDT(awaiting.amount)}.
          </p>
          <Link href={base} className={buttonVariants({ className: "h-9 px-4" })}>
            Pay now
          </Link>
        </div>
      )}

      <BookingRows
        title="Recent bookings"
        items={recent}
        hrefFor={(id) => `${base}/${id}`}
        action={
          recent.length > 0 && (
            <Link href={base} className="text-sm text-leaf hover:underline">
              See all
            </Link>
          )
        }
        empty={
          <>
            You haven&apos;t booked yet.{" "}
            <Link href="/dashboard/customer/packages" className="text-leaf hover:underline">
              Find a package
            </Link>{" "}
            for your next event.
          </>
        }
      />
    </>
  );
}
