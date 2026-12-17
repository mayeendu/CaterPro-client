import type { Metadata } from "next";
import { BookingDetails } from "@/components/bookings/BookingDetails";

export const metadata: Metadata = { title: "Booking details" };
export const instant = false;

export default function ManagerBookingDetailsPage() {
  return <BookingDetails viewer="manager" />;
}
