import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { dashboardPathFor } from "@/types/roles";
import { DashboardSkeleton } from "@/components/shared/Skeletons";

// Only forwards to the right dashboard, so it always waits for the session.
export const instant = false;

async function ForwardToRoleDashboard() {
  const session = await requireUser();
  redirect(dashboardPathFor(session.user.role));
  return null;
}

export default function DashboardIndex() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ForwardToRoleDashboard />
    </Suspense>
  );
}
