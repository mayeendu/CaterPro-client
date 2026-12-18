import type { MenuItem } from "./catalog";

// Mirrors CaterPro-server/src/constants/bookings.ts.
export const BOOKING_STATUSES = ["pending", "rejected", "cancelled", "confirmed", "preparation", "in_progress", "completed"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export const EVENT_TYPES = [
  "Wedding",
  "Holud",
  "Walima",
  "Birthday",
  "Corporate",
  "Conference",
  "Family gathering",
  "Religious or Iftar",
  "Outdoor party",
  "Other",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  rejected: "Rejected",
  cancelled: "Cancelled",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In progress",
  completed: "Completed",
};

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Processing",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

// What the manager's button says for each next step.
export const TRANSITION_ACTIONS: Partial<Record<BookingStatus, string>> = {
  confirmed: "Accept request",
  rejected: "Reject",
  preparation: "Start preparation",
  in_progress: "Mark in progress",
  completed: "Mark completed",
};

export interface Person {
  _id: string;
  name: string;
  email?: string;
  phone?: string | null;
  image?: string | null;
}

// Same reasons as the server (constants/bookings.ts).
export const ISSUE_REASONS = [
  { value: "no_show", label: "Caterer or customer didn't show up" },
  { value: "quality", label: "Food or service not as described" },
  { value: "late", label: "Late delivery or setup" },
  { value: "food_safety", label: "Food safety concern" },
  { value: "billing", label: "Payment or price problem" },
  { value: "fraud", label: "Suspected fraud or fake booking" },
  { value: "conduct", label: "Rude or unsafe behaviour" },
  { value: "other", label: "Something else" },
] as const;
export type IssueReason = (typeof ISSUE_REASONS)[number]["value"];
export const ISSUE_REASON_LABELS = Object.fromEntries(ISSUE_REASONS.map((r) => [r.value, r.label])) as Record<IssueReason, string>;

// A problem a customer or caterer reported. They see only their own reports; admins see all.
export interface BookingIssue {
  _id: string;
  reason: IssueReason;
  message: string;
  status: "open" | "resolved";
  reporterRole: "customer" | "manager";
  reportedAt: string;
  resolution?: string;
  resolvedAt?: string;
}

export interface BookingSummary {
  _id: string;
  packageId: string;
  packageSnapshot: { name: string; image: string | null; pricePerPerson: number; minGuests: number; categoryName: string | null };
  eventType: EventType;
  eventDate: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  customer?: Person;
  manager?: Person;
  issues?: BookingIssue[];
  createdAt: string;
}

export interface BookingDetail extends Omit<BookingSummary, "packageSnapshot"> {
  packageSnapshot: BookingSummary["packageSnapshot"] & { description: string; additionalInfo: string; menuItems: MenuItem[] };
  specialInstructions: string;
  rejectionReason?: string;
  cancelReason?: string;
  cancelledBy?: "customer" | "admin";
  statusHistory: { status: BookingStatus; at: string; role: string; note?: string }[];
  business?: { businessName?: string; phone?: string; address?: string; image?: string };
  allowedTransitions: BookingStatus[];
  canCancel: boolean;
  awaitingPayment: boolean;
  review?: { _id: string; rating: number; comment: string; createdAt: string } | null;
  canReview?: boolean;
  canReportIssue?: boolean;
  transactionId?: string;
  paidAt?: string;
}

export interface AppNotification {
  _id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}
