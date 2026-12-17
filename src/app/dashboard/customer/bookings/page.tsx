import type { Metadata } from "next";
import { BookingsBoard } from "@/components/bookings/BookingsBoard";

export const metadata: Metadata = { title: "My bookings" };
export const instant = false;

export default function CustomerBookingsPage() {
  return <BookingsBoard mode="customer" />;
}
