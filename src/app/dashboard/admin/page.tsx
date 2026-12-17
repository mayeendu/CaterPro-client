import type { Metadata } from "next";
import { AdminOverview } from "@/components/overview/AdminOverview";

export const metadata: Metadata = { title: "Admin dashboard" };

// Dashboard pages wait for the server role check (see the role layout).
export const instant = false;

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
