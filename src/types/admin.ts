import type { BookingStatus, PaymentStatus } from "./bookings";
import type { Role } from "./roles";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  image?: string | null;
  phone?: string | null;
  createdAt: string;
  packageCount: number;
  bookingCount: number;
  businessName?: string;
}

export interface BusinessProfile {
  _id?: string;
  businessName: string;
  description: string;
  phone: string;
  address: string;
  image?: string | null;
  updatedAt?: string;
}

export interface AdminUserDetail extends Omit<AdminUser, "packageCount" | "bookingCount" | "businessName"> {
  business: BusinessProfile | null;
  bookingsByStatus: Partial<Record<BookingStatus, number>>;
  bookingTotal: number;
  paid: { amount: number; count: number };
  packages: { _id: string; name: string; pricePerPerson: number; isAvailable: boolean; hiddenByAdmin: boolean; images: string[] }[];
  recentBookings: {
    _id: string;
    packageName: string;
    eventDate: string;
    totalAmount: number;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    otherName?: string;
  }[];
}
