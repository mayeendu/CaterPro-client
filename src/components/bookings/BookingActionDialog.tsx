"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatEventDate } from "@/lib/dates";
import { formatBDT } from "@/lib/format";
import type { BookingStatus } from "@/types/bookings";
import { useBookingActions } from "./useBookingActions";

export type BookingAction = BookingStatus | "cancel";
export type PendingAction = {
  action: BookingAction;
  booking: { _id: string; packageSnapshot: { name: string }; eventDate: string; totalAmount: number; customer?: { name: string } };
  asAdmin?: boolean;
};

function copyFor({ action, booking, asAdmin }: PendingAction) {
  const name = booking.packageSnapshot.name;
  const date = formatEventDate(booking.eventDate);
  switch (action) {
    case "confirmed":
      return {
        title: `Accept this request for ${date}?`,
        description: `${booking.customer?.name ?? "The customer"} booked ${name} for ${formatBDT(booking.totalAmount)}. Accept only if you can cater on that date. The customer pays after the event.`,
        confirm: "Accept request",
        tone: "default" as const,
      };
    case "rejected":
      return {
        title: "Reject this request?",
        description: "The customer is told the request was declined. Add a short reason to help them.",
        confirm: "Reject request",
        tone: "danger" as const,
        note: "Reason (optional)",
      };
    case "preparation":
      return { title: "Start preparation?", description: `The customer sees that you're preparing ${name}.`, confirm: "Start preparation", tone: "default" as const };
    case "in_progress":
      return { title: "Mark the event in progress?", description: "Use this once you're serving at the venue.", confirm: "Mark in progress", tone: "default" as const };
    case "completed":
      return {
        title: "Mark the event completed?",
        description: `This opens payment for the customer: ${formatBDT(booking.totalAmount)}. It can't be undone.`,
        confirm: "Mark completed",
        tone: "default" as const,
      };
    case "cancel":
      return asAdmin
        ? {
            title: "Cancel this booking?",
            description: "Both the customer and the caterer are notified. Use this for fraudulent or reported bookings.",
            confirm: "Cancel booking",
            tone: "danger" as const,
            note: "Reason (shown to both)",
          }
        : {
            title: "Cancel your request?",
            description: `Your request for ${name} on ${date} will be withdrawn. You can book again later.`,
            confirm: "Cancel request",
            tone: "danger" as const,
          };
    default:
      return { title: "Update booking?", description: "", confirm: "Confirm", tone: "default" as const };
  }
}

// Confirms a booking action before sending it, with an optional reason for rejections and admin cancellations.
export function BookingActionDialog({ pending, onClose }: { pending: PendingAction | null; onClose: () => void }) {
  const [note, setNote] = useState("");
  const { transition, cancel } = useBookingActions(() => {
    setNote("");
    onClose();
  });
  const copy = pending ? copyFor(pending) : null;
  const busy = transition.isPending || cancel.isPending;

  return (
    <ConfirmDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) {
          setNote("");
          onClose();
        }
      }}
      title={copy?.title ?? ""}
      description={copy?.description ?? ""}
      confirmLabel={copy?.confirm ?? "Confirm"}
      cancelLabel="Go back"
      tone={copy?.tone}
      pending={busy}
      onConfirm={() => {
        if (!pending) return;
        if (pending.action === "cancel") cancel.mutate({ id: pending.booking._id, reason: note.trim() });
        else transition.mutate({ id: pending.booking._id, status: pending.action, note: note.trim() });
      }}
    >
      {copy && "note" in copy && copy.note && (
        <div className="space-y-1.5">
          <Label htmlFor="booking-action-note">{copy.note}</Label>
          <Textarea id="booking-action-note" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className="bg-white" />
        </div>
      )}
    </ConfirmDialog>
  );
}
