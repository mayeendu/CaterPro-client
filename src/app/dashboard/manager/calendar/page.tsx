import type { Metadata } from "next";
import { EventCalendar } from "@/components/calendar/EventCalendar";

export const metadata: Metadata = { title: "Event calendar" };
export const instant = false;

export default function ManagerCalendarPage() {
  return <EventCalendar />;
}
