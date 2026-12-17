import type { BookingStatus, PaymentStatus } from "./bookings";

export interface MonthRevenue {
  month: string; // "2026-12"
  amount: number;
  payments: number;
}
export interface StatusCount {
  status: BookingStatus;
  count: number;
}
export interface PopularPackage {
  packageId: string;
  name: string;
  bookings: number;
  guests: number;
}
export interface RecentBooking {
  _id: string;
  packageSnapshot: { name: string; image?: string | null };
  eventType: string;
  eventDate: string;
  guestCount: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  customer?: { _id: string; name: string };
}
type Owed = { count: number; amount: number };

export interface CustomerOverview {
  totals: { bookings: number; pending: number; confirmed: number; completed: number; amountPaid: number };
  awaiting: Owed;
  recent: RecentBooking[];
}
export interface ManagerOverview {
  totals: {
    packages: number;
    bookingRequests: number;
    pending: number;
    confirmed: number;
    completed: number;
    revenue: number;
    successfulTransactions: number;
  };
  awaiting: Owed;
  monthlyRevenue: MonthRevenue[];
  statusDistribution: StatusCount[];
  popularPackages: PopularPackage[];
  upcoming: RecentBooking[];
}
export interface AdminOverview {
  totals: {
    customers: number;
    managers: number;
    activeManagers: number;
    packages: number;
    bookings: number;
    completed: number;
    active: number;
    revenue: number;
    successfulTransactions: number;
  };
  awaiting: Owed;
  monthlyRevenue: MonthRevenue[];
  statusDistribution: StatusCount[];
  popularPackages: PopularPackage[];
  perManager: { managerId: string; name: string; bookings: number; completed: number }[];
  recent: RecentBooking[];
}
