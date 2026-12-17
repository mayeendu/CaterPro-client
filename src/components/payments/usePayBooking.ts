"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";
import type { ApiResponse } from "@/types/catalog";

// Opens Stripe Checkout for a completed booking. The server decides the amount; the browser only sends the booking id.
export function usePayBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) =>
      api<ApiResponse<{ url: string; transactionId: string }>>("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      }),
    onSuccess: (res) => {
      // Stay "pending" while the browser leaves for Stripe, so the button can't be pressed twice.
      window.location.assign(res.data.url);
      return new Promise(() => {});
    },
    onError: (error) => {
      toast.error(errorMessage(error, "Couldn't open the payment page"));
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}
