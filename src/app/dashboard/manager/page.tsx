import type { Metadata } from "next";
import { DashboardPlaceholder } from "@/components/dashboard/DashboardPlaceholder";

export const metadata: Metadata = { title: "Manager dashboard" };

// Dashboard pages wait for the server role check (see the role layout).
export const instant = false;

export default function ManagerDashboardPage() {
  return <DashboardPlaceholder role="manager" />;
}
