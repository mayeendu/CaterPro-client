"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookingStatusBadge } from "@/components/bookings/StatusBadges";
import { PackageStatusBadge } from "@/components/catalog/PackageStatusBadge";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import { STATUS_LABELS, type BookingStatus } from "@/types/bookings";
import type { AdminUserDetail } from "@/types/admin";
import type { ApiResponse } from "@/types/catalog";

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-mist/50 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold text-ink">{value}</p>
    </div>
  );
}

// Everything about one customer or manager: contact, business, money, packages and recent bookings.
export function UserDetailsDialog({ id, onOpenChange }: { id: string | null; onOpenChange: (open: boolean) => void }) {
  const q = useQuery({
    queryKey: ["admin", "users", "detail", id],
    queryFn: () => api<ApiResponse<AdminUserDetail>>(`/api/admin/users/${id}`).then((r) => r.data),
    enabled: id !== null,
  });
  const u = q.data;
  const isManager = u?.role === "manager";

  return (
    <Dialog open={id !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-leaf">{u?.name ?? "Account details"}</DialogTitle>
          <DialogDescription>{u ? `${u.email}. Joined ${formatDateTime(u.createdAt)}` : "Loading…"}</DialogDescription>
        </DialogHeader>
        {q.isPending ? (
          <Skeleton className="h-80 rounded-lg" />
        ) : q.isError ? (
          <QueryError error={q.error} retry={() => q.refetch()} />
        ) : u ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <UserAvatar name={u.name} image={u.image} />
              <div className="text-sm">
                <p>
                  {u.phone || "No phone number"}
                  {u.status === "inactive" && <span className="ml-2 rounded-full bg-pomegranate/10 px-2 py-0.5 text-xs text-pomegranate">Deactivated</span>}
                </p>
              </div>
            </div>

            {isManager && (
              <section>
                <h3 className="mb-1 font-medium text-ink">Business</h3>
                {u.business ? (
                  <div className="text-sm">
                    <p className="font-semibold">{u.business.businessName}</p>
                    <p className="text-muted-foreground">
                      {u.business.phone}. {u.business.address}
                    </p>
                    {u.business.description && <p className="mt-1 text-ink/80">{u.business.description}</p>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">They haven&apos;t added business details yet.</p>
                )}
              </section>
            )}

            <section>
              <h3 className="mb-2 font-medium text-ink">Activity</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Figure label={isManager ? "Bookings received" : "Bookings made"} value={u.bookingTotal.toLocaleString("en-IN")} />
                <Figure label="Completed" value={(u.bookingsByStatus.completed ?? 0).toLocaleString("en-IN")} />
                <Figure label={isManager ? "Revenue received" : "Amount paid"} value={formatBDT(u.paid.amount)} />
                {isManager ? <Figure label="Packages" value={u.packages.length.toLocaleString("en-IN")} /> : <Figure label="Payments" value={u.paid.count.toLocaleString("en-IN")} />}
              </div>
              {u.bookingTotal > 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {(Object.entries(u.bookingsByStatus) as [BookingStatus, number][])
                    .map(([status, count]) => `${STATUS_LABELS[status]} ${count}`)
                    .join(", ")}
                </p>
              )}
            </section>

            {isManager && (
              <section>
                <h3 className="mb-2 font-medium text-ink">Packages</h3>
                {u.packages.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No packages yet.</p>
                ) : (
                  <ul className="divide-y rounded-lg border">
                    {u.packages.map((p) => (
                      <li key={p._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <Link href={`/dashboard/admin/packages/${p._id}/edit`} className="min-w-0 truncate text-leaf hover:underline">
                          {p.name}
                        </Link>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="tabular-nums">{formatBDT(p.pricePerPerson)}/guest</span>
                          <PackageStatusBadge isAvailable={p.isAvailable} hiddenByAdmin={p.hiddenByAdmin} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <section>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="font-medium text-ink">Recent bookings</h3>
                {u.bookingTotal > 0 && (
                  <Link
                    href={isManager ? `/dashboard/admin/bookings?manager=${u._id}` : `/dashboard/admin/bookings?search=${encodeURIComponent(u.name)}`}
                    className="text-sm text-leaf hover:underline"
                  >
                    See all {pluralize(u.bookingTotal, "booking")}
                  </Link>
                )}
              </div>
              {u.recentBookings.length === 0 ? (
                <p className="text-sm text-muted-foreground">No bookings yet.</p>
              ) : (
                <ul className="divide-y rounded-lg border">
                  {u.recentBookings.map((b) => (
                    <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                      <Link href={`/dashboard/admin/bookings/${b._id}`} className="min-w-0 text-leaf hover:underline">
                        {b.packageName}
                        <span className="block text-xs text-muted-foreground">
                          {b.otherName ? `${isManager ? "For" : "With"} ${b.otherName}, ` : ""}
                          {formatEventDate(b.eventDate)}
                        </span>
                      </Link>
                      <span className="flex items-center gap-2">
                        <BookingStatusBadge status={b.status} />
                        <span className="tabular-nums">{formatBDT(b.totalAmount)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {isManager && (
              <Link href={`/dashboard/admin/packages`} className={buttonVariants({ variant: "outline", className: "h-10 w-full" })}>
                Manage all packages
              </Link>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
