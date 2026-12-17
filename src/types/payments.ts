// Mirrors CaterPro-server/src/constants/payments.ts.
export const TRANSACTION_STATUSES = ["pending", "paid", "failed", "refunded"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const TRANSACTION_LABELS: Record<TransactionStatus, string> = {
  pending: "Pending",
  paid: "Successful",
  failed: "Failed",
  refunded: "Refunded",
};

// Stripe's 8-digit limit: ৳9,99,999 is the most one online payment can be.
export const MAX_ONLINE_TOTAL = 999_999;

export const METHOD_LABELS: Record<string, string> = {
  card: "Card (Stripe)",
  link: "Link (Stripe)",
};
export const methodLabel = (method: string | null | undefined) =>
  method ? (METHOD_LABELS[method] ?? `${method[0].toUpperCase()}${method.slice(1)} (Stripe)`) : "Stripe";

export interface Transaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageName: string;
  amount: number;
  currency: string;
  provider: "stripe";
  method: string | null;
  status: TransactionStatus;
  failureReason?: string | null;
  paymentIntentId?: string | null;
  createdAt: string;
  paidAt?: string | null;
  refundedAt?: string | null;
  customer?: { _id: string; name: string; email?: string; phone?: string };
  manager?: { _id: string; name: string; email?: string };
  booking?: { _id: string; eventDate: string; eventType: string; guestCount: number; status: string; location: string };
}

export interface PaymentSummary {
  paid: { amount: number; count: number };
  pending: { amount: number; count: number };
  failed: { amount: number; count: number };
  refunded: { amount: number; count: number };
  awaiting: { amount: number; count: number };
}

export interface VerifiedPayment {
  _id: string;
  transactionId: string;
  status: TransactionStatus;
  amount: number;
  packageName: string;
  bookingId: string;
  paidAt: string | null;
  failureReason: string | null;
}
