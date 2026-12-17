import type { Metadata } from "next";
import { BookingsBoard } from "@/components/bookings/BookingsBoard";

export const metadata: Metadata = { title: "Confirmed events" };
export const instant = false;

export default function ManagerEventsPage() {
  return <BookingsBoard mode="events" />;
}
