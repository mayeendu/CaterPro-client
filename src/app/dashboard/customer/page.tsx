import type { Metadata } from "next";
import { CustomerOverview } from "@/components/overview/CustomerOverview";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Customer dashboard" };

// Dashboard pages wait for the server role check (see the role layout).
export const instant = false;

export default async function CustomerDashboardPage() {
  const session = await getSession();
  return <CustomerOverview name={session?.user.name ?? ""} />;
}
