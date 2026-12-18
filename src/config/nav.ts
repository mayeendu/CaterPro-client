import {
  CalendarCheck,
  CalendarDays,
  Heart,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  Receipt,
  Search,
  Shapes,
  UserRound,
  Users,
  UtensilsCrossed,
  ChefHat,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types/roles";

export const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export type DashboardLink = { href: string; label: string; icon: LucideIcon; exact?: boolean };

export const dashboardLinks: Record<Role, DashboardLink[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore packages", icon: Search },
    { href: "/dashboard/customer/bookings", label: "My bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/customer/payments", label: "Payment history", icon: Receipt },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/manager/packages", label: "My packages", icon: UtensilsCrossed },
    { href: "/dashboard/manager/bookings", label: "Booking requests", icon: ClipboardList },
    { href: "/dashboard/manager/events", label: "Events", icon: CalendarCheck },
    { href: "/dashboard/manager/calendar", label: "Event calendar", icon: CalendarDays },
    { href: "/dashboard/manager/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/managers", label: "Catering managers", icon: ChefHat },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Shapes },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
  ],
};

export const roleLabels: Record<Role, string> = {
  customer: "Customer",
  manager: "Catering manager",
  admin: "Admin",
};

export const profilePathFor = (role: string | null | undefined) =>
  role === "customer" || role === "manager" || role === "admin" ? `/dashboard/${role}/profile` : null;

export const isActive = (pathname: string, href: string, exact = false) =>
  exact || href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
