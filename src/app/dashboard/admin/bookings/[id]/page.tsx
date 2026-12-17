import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingDetails } from "@/components/bookings/BookingDetails";

export const metadata: Metadata = { title: "Booking details" };
export const instant = false;

export default function AdminBookingDetailsPage() {
  return (
    <Suspense>
      <BookingDetails viewer="admin" />
    </Suspense>
  );
}
