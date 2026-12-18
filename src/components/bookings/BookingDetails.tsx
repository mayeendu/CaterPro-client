"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Ban, Check, ChefHat, CreditCard, Flag, LoaderCircle, Lock, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Stars } from "@/components/reviews/Stars";
import { PrintedMenu } from "@/components/catalog/PrintedMenu";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatDateTime, formatEventDate } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiResponse } from "@/types/catalog";
import { TRANSITION_ACTIONS, type BookingDetail, type BookingStatus } from "@/types/bookings";
import { usePayBooking } from "@/components/payments/usePayBooking";
import { BookingActionDialog, type PendingAction } from "./BookingActionDialog";
import { BookingIssues, ReportIssueDialog } from "./BookingIssues";
import { QUOTATION_STATUSES, QuotationButton } from "./QuotationButton";
import { BookingStatusBadge, PaymentStatusBadge } from "./StatusBadges";

type Viewer = "customer" | "manager" | "admin";

const BACK: Record<Viewer, { href: string; label: string }> = {
  customer: { href: "/dashboard/customer/bookings", label: "My bookings" },
  manager: { href: "/dashboard/manager/bookings", label: "Booking requests" },
  admin: { href: "/dashboard/admin/bookings", label: "All bookings" },
};

const STEPS: { key: BookingStatus | "paid"; label: string }[] = [
  { key: "pending", label: "Requested" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "paid", label: "Paid" },
];
const ORDER: BookingStatus[] = ["pending", "confirmed", "preparation", "in_progress", "completed"];

// Requested → … → Paid, with the time each step happened.
function ProgressTracker({ booking }: { booking: BookingDetail }) {
  const reached = ORDER.indexOf(booking.status);
  const isPaid = booking.paymentStatus === "paid";
  const when = (status: string) => booking.statusHistory.find((h) => h.status === status)?.at;

  return (
    <ol className="grid grid-cols-3 gap-y-5 sm:grid-cols-6" aria-label="Booking progress">
      {STEPS.map((step, i) => {
        const done = step.key === "paid" ? isPaid : i <= reached;
        const current = step.key === "paid" ? false : i === reached && !(step.key === "completed" && isPaid);
        const at = step.key === "paid" ? undefined : when(step.key);
        return (
          <li key={step.key} className="relative flex flex-col items-center text-center" aria-current={current ? "step" : undefined}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className={cn("absolute top-3.5 right-1/2 left-[-50%] h-0.5", done ? "bg-leaf" : "bg-border", i % 3 === 0 && "max-sm:hidden")}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 bg-white text-xs font-semibold",
                done ? "border-leaf bg-leaf text-white" : "border-border text-muted-foreground",
                current && "ring-4 ring-brass/30"
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={cn("mt-2 text-sm", done ? "font-medium text-leaf" : "text-muted-foreground")}>{step.label}</span>
            {at && <span className="text-xs text-muted-foreground">{formatDateTime(at)}</span>}
            <span className="sr-only">{done ? "done" : "not yet"}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-white p-5", className)}>
      <h2 className="text-lg text-leaf">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function BookingDetails({ viewer }: { viewer: Viewer }) {
  const { id } = useParams<{ id: string }>();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [reporting, setReporting] = useState(false);
  const cancelledCheckout = useSearchParams().get("payment") === "cancelled";
  const pay = usePayBooking();
  const query = useQuery({
    queryKey: ["bookings", "detail", id],
    queryFn: () => api<ApiResponse<BookingDetail>>(`/api/bookings/${id}`).then((r) => r.data),
    refetchInterval: 60_000,
  });

  const back = (
    <Link href={BACK[viewer].href} className={buttonVariants({ variant: "ghost", className: "mb-4 -ml-2.5 h-9 text-leaf" })}>
      <ArrowLeft /> {BACK[viewer].label}
    </Link>
  );

  if (query.isPending) {
    return (
      <>
        {back}
        <Skeleton className="mb-6 h-10 w-2/3" />
        <Skeleton className="mb-6 h-28 rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </>
    );
  }
  if (query.isError) {
    return (
      <>
        {back}
        <QueryError error={query.error} retry={() => query.refetch()} />
      </>
    );
  }

  const b = query.data;
  const snap = b.packageSnapshot;
  const closed = b.status === "cancelled" || b.status === "rejected";
  const caterer = b.business?.businessName || b.manager?.name || "Your caterer";

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BookingStatusBadge status={b.status} />
            <PaymentStatusBadge status={b.paymentStatus} bookingStatus={b.status} />
          </div>
          <h1 className="mt-2 text-2xl text-leaf sm:text-3xl">
            {viewer === "customer" ? snap.name : `${b.customer?.name ?? "Customer"}: ${b.eventType}`}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Requested {formatDateTime(b.createdAt)}. Booking #{b._id.slice(-6).toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUOTATION_STATUSES.includes(b.status) && <QuotationButton bookingId={b._id} />}
          {viewer === "manager" &&
            b.allowedTransitions.map((status) => (
              <Button
                key={status}
                variant={status === "rejected" ? "outline" : "default"}
                className={cn("h-10 px-4", status === "rejected" && "text-destructive hover:text-destructive")}
                onClick={() => setPending({ action: status, booking: b })}
              >
                {TRANSITION_ACTIONS[status]}
              </Button>
            ))}
          {viewer === "admin" && b.canCancel && (
            <Button variant="outline" className="h-10 px-4 text-destructive hover:text-destructive" onClick={() => setPending({ action: "cancel", booking: b, asAdmin: true })}>
              <Ban /> Cancel booking
            </Button>
          )}
          {viewer === "customer" && b.canCancel && (
            <Button variant="outline" className="h-10 px-4 text-destructive hover:text-destructive" onClick={() => setPending({ action: "cancel", booking: b })}>
              <Ban /> Cancel request
            </Button>
          )}
          {b.canReportIssue && (
            <Button variant="ghost" className="h-10 px-3 text-ink/80" onClick={() => setReporting(true)}>
              <Flag /> Report a problem
            </Button>
          )}
        </div>
      </div>

      {closed ? (
        <div role="status" className="mb-6 rounded-xl border border-pomegranate/25 bg-pomegranate/5 p-5">
          <p className="font-medium text-pomegranate">
            {b.status === "rejected"
              ? "The caterer declined this request."
              : b.cancelledBy === "admin"
                ? "CaterPro cancelled this booking."
                : viewer === "customer"
                  ? "You cancelled this request."
                  : "The customer cancelled this request."}
          </p>
          {(b.rejectionReason || b.cancelReason) && <p className="mt-1 text-sm text-ink/80">Reason: {b.rejectionReason || b.cancelReason}</p>}
        </div>
      ) : (
        <div className="mb-6 rounded-xl border bg-white px-4 py-6">
          <ProgressTracker booking={b} />
        </div>
      )}

      <BookingIssues booking={b} viewer={viewer} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Event">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Occasion</dt>
              <dd className="mt-0.5 font-medium">{b.eventType}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date</dt>
              <dd className="mt-0.5 font-medium">{formatEventDate(b.eventDate)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">Location</dt>
              <dd className="mt-0.5 flex items-start gap-1.5 font-medium">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden="true" /> {b.location}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Guests</dt>
              <dd className="mt-0.5 font-medium">{pluralize(b.guestCount, "guest")}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">Special instructions</dt>
              <dd className="mt-0.5 whitespace-pre-line">{b.specialInstructions || "None"}</dd>
            </div>
          </dl>
        </Panel>

        <Panel title="Price and payment">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Price per guest</dt>
              <dd>{formatBDT(snap.pricePerPerson)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Guests</dt>
              <dd>× {b.guestCount.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t pt-3">
              <dt className="font-medium">Total</dt>
              <dd className="text-2xl font-semibold">{formatBDT(b.totalAmount)}</dd>
            </div>
          </dl>
          <div className="mt-4 rounded-lg bg-mist/60 p-3 text-sm">
            {b.paymentStatus === "paid" ? (
              <div className="space-y-1">
                <p className="font-medium text-leaf">Paid in full. Thank you!</p>
                {b.paidAt && <p className="text-muted-foreground">Paid {formatDateTime(b.paidAt)}</p>}
                {b.transactionId && (
                  <p className="text-muted-foreground">
                    Transaction <span className="font-medium text-ink">{b.transactionId}</span>
                  </p>
                )}
              </div>
            ) : b.paymentStatus === "refunded" ? (
              <p className="text-muted-foreground">This payment was refunded.</p>
            ) : closed ? (
              <p className="text-muted-foreground">No payment is due for this booking.</p>
            ) : b.awaitingPayment ? (
              viewer === "customer" ? (
                <div className="space-y-3">
                  {cancelledCheckout && !pay.isPending ? (
                    <p role="status" className="text-ink">You left the payment page, so nothing was charged. You can pay whenever you&apos;re ready.</p>
                  ) : b.paymentStatus === "failed" ? (
                    <p role="status" className="text-pomegranate">Your last payment didn&apos;t go through. Nothing was charged; please try again.</p>
                  ) : (
                    <p>The event is complete. Pay the full {formatBDT(b.totalAmount)} in one secure online payment.</p>
                  )}
                  <Button className="h-10 w-full" disabled={pay.isPending} onClick={() => pay.mutate(b._id)}>
                    {pay.isPending ? <LoaderCircle className="animate-spin" /> : <CreditCard />}
                    {pay.isPending ? "Opening secure payment…" : `Pay ${formatBDT(b.totalAmount)}`}
                  </Button>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="size-3.5" aria-hidden="true" /> Card details are entered on Stripe&apos;s page, never on CaterPro.
                  </p>
                </div>
              ) : (
                <p>Completed and awaiting the customer&apos;s payment. It&apos;s marked paid automatically once the payment is verified.</p>
              )
            ) : (
              <p className="text-muted-foreground">
                {viewer === "manager"
                  ? "The customer pays after you mark the event completed. You can't mark it paid yourself."
                  : viewer === "customer"
                    ? "Nothing to pay yet. Payment opens once the caterer marks the event completed."
                    : "Payment opens once the caterer marks the event completed."}
              </p>
            )}
          </div>
        </Panel>

        {viewer !== "customer" && (
          <Panel title="Customer">
            <div className="space-y-1.5 text-sm">
              <p className="flex items-center gap-1.5 font-semibold">
                <UserRound className="size-4 text-brass" aria-hidden="true" /> {b.customer?.name}
              </p>
              {b.customer?.email && (
                <p className="flex items-center gap-1.5">
                  <Mail className="size-4 text-brass" aria-hidden="true" />
                  <a href={`mailto:${b.customer.email}`} className="text-leaf hover:underline">
                    {b.customer.email}
                  </a>
                </p>
              )}
              {b.customer?.phone && (
                <p className="flex items-center gap-1.5">
                  <Phone className="size-4 text-brass" aria-hidden="true" />
                  <a href={`tel:${b.customer.phone}`} className="text-leaf hover:underline">
                    {b.customer.phone}
                  </a>
                </p>
              )}
            </div>
          </Panel>
        )}

        {viewer !== "manager" && (
          <Panel title={viewer === "customer" ? "Your caterer" : "Caterer"}>
            <div className="flex items-start gap-3">
              <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mist text-leaf">
                {b.business?.image ? <RemoteImage src={b.business.image} alt="" fill sizes="44px" className="object-cover" /> : <ChefHat className="size-5" aria-hidden="true" />}
              </div>
              <div className="space-y-1 text-sm">
                <p className="font-semibold">{caterer}</p>
                {viewer === "admin" && b.manager?.email && (
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Mail className="size-4" aria-hidden="true" /> {b.manager.email}
                  </p>
                )}
                {b.business?.phone && (
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <Phone className="size-4" aria-hidden="true" /> {b.business.phone}
                  </p>
                )}
                {b.business?.address && (
                  <p className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="size-4" aria-hidden="true" /> {b.business.address}
                  </p>
                )}
              </div>
            </div>
          </Panel>
        )}

        <Panel title="Package">
          <div className="flex gap-3">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mist">
              {snap.image && <RemoteImage src={snap.image} alt="" fill sizes="64px" className="object-cover" />}
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{snap.name}</p>
              {snap.categoryName && <p className="text-brass">{snap.categoryName}</p>}
              <Link href={`/packages/${b.packageId}`} className="text-leaf hover:underline">
                View the package page
              </Link>
            </div>
          </div>
          <p className="mt-3 line-clamp-4 text-sm text-ink/80">{snap.description}</p>
          {snap.additionalInfo && <p className="mt-2 text-sm text-muted-foreground">{snap.additionalInfo}</p>}
        </Panel>
      </div>

      {(b.canReview || b.review) && (
        <Panel title={b.review ? (viewer === "customer" ? "Your review" : "Customer review") : "Rate your event"} className="mt-6">
          {b.review ? (
            <div>
              <Stars value={b.review.rating} />
              <p className="mt-2 whitespace-pre-line text-ink/85">{b.review.comment}</p>
              {viewer === "customer" && (
                <Link href={`/packages/${b.packageId}#reviews`} className="mt-2 inline-block text-sm text-leaf hover:underline">
                  See it on the package page
                </Link>
              )}
            </div>
          ) : (
            <ReviewForm bookingId={b._id} packageName={snap.name} />
          )}
        </Panel>
      )}

      <section className="mt-6" aria-labelledby="booked-menu">
        <h2 id="booked-menu" className="mb-3 text-lg text-leaf">
          Menu for this booking
        </h2>
        <PrintedMenu
          title={snap.name}
          subtitle={`As booked: ${pluralize(snap.menuItems.length, "dish", "dishes")} for ${pluralize(b.guestCount, "guest")}`}
          items={snap.menuItems}
        />
      </section>

      <BookingActionDialog pending={pending} onClose={() => setPending(null)} />
      {b.canReportIssue && <ReportIssueDialog bookingId={b._id} open={reporting} onOpenChange={setReporting} />}
    </>
  );
}
