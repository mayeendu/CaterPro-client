import type { BookingStatus, PaymentStatus } from "./bookings";

export interface CalendarEvent {
  _id: string;
  eventDate: string;
  eventType: string;
  location: string;
  guestCount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  packageName: string;
  customer?: { name?: string; phone?: string };
}
