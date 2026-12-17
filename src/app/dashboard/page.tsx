import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { dashboardPathFor } from "@/types/roles";

// /dashboard sends each user to the dashboard for their role.
export default async function DashboardIndex() {
  const session = await requireUser();
  redirect(dashboardPathFor(session.user.role));
}
