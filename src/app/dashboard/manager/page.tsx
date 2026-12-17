import type { Metadata } from "next";
import { ManagerOverview } from "@/components/overview/ManagerOverview";

export const metadata: Metadata = { title: "Manager dashboard" };

// Dashboard pages wait for the server role check (see the role layout).
export const instant = false;

export default function ManagerDashboardPage() {
  return <ManagerOverview />;
}
