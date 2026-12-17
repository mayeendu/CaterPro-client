import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PAYMENT_LABELS, STATUS_LABELS, type BookingStatus, type PaymentStatus } from "@/types/bookings";

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-brass/15 text-[#7a5715]",
  confirmed: "bg-leaf/10 text-leaf",
  preparation: "bg-leaf/10 text-leaf",
  in_progress: "bg-leaf text-white",
  completed: "bg-leaf-deep text-white",
  rejected: "bg-pomegranate/10 text-pomegranate",
  cancelled: "bg-muted text-muted-foreground",
};

export function BookingStatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  return <Badge className={cn(STATUS_STYLES[status], className)}>{STATUS_LABELS[status]}</Badge>;
}

// "Awaiting payment" makes completed-but-unpaid bookings easy to spot, as the brief asks.
export function PaymentStatusBadge({ status, bookingStatus }: { status: PaymentStatus; bookingStatus: BookingStatus }) {
  // Nothing is owed on a cancelled or rejected request, so there is no payment status to show.
  if ((bookingStatus === "cancelled" || bookingStatus === "rejected") && status === "unpaid") return null;
  if (status === "paid") return <Badge className="bg-leaf/10 text-leaf">Paid</Badge>;
  if (bookingStatus === "completed" && status !== "refunded") {
    return <Badge className="bg-brass text-white">{status === "pending" ? "Payment processing" : "Awaiting payment"}</Badge>;
  }
  if (status === "failed") return <Badge className="bg-pomegranate/10 text-pomegranate">Payment failed</Badge>;
  return (
    <Badge variant="outline" className="text-muted-foreground">
      {PAYMENT_LABELS[status]}
    </Badge>
  );
}
