import type { Metadata } from "next";
import { BookingsBoard } from "@/components/bookings/BookingsBoard";

export const metadata: Metadata = { title: "Booking requests" };
export const instant = false;

export default function ManagerBookingsPage() {
  return <BookingsBoard mode="requests" />;
}
