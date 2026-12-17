"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { BookingStatus } from "@/types/bookings";

const SUCCESS: Partial<Record<BookingStatus, string>> = {
  confirmed: "Booking accepted. The customer has been notified.",
  rejected: "Request rejected. The customer has been notified.",
  preparation: "Marked as in preparation",
  in_progress: "Marked as in progress",
  completed: "Event completed. The customer can now pay.",
};

// Status changes and cancellations, with the lists and notifications refreshed afterwards.
export function useBookingActions(onDone?: () => void) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
  };

  const transition = useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: BookingStatus; note?: string }) =>
      api(`/api/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, note: note || undefined }) }),
    onSuccess: (_d, v) => {
      toast.success(SUCCESS[v.status] ?? "Booking updated");
      refresh();
      onDone?.();
    },
    onError: (error) => {
      toast.error(errorMessage(error, "Couldn't update the booking"));
      refresh();
    },
  });

  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      api(`/api/bookings/${id}/cancel`, { method: "PATCH", body: JSON.stringify({ reason: reason || undefined }) }),
    onSuccess: () => {
      toast.success("Booking cancelled");
      refresh();
      onDone?.();
    },
    onError: (error) => {
      toast.error(errorMessage(error, "Couldn't cancel the booking"));
      refresh();
    },
  });

  return { transition, cancel };
}
