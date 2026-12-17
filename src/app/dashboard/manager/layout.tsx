import { Suspense } from "react";
import { RoleGate } from "@/components/dashboard/RoleGate";
import { DashboardSkeleton } from "@/components/shared/Skeletons";

// The role check must finish before any dashboard content is sent, so navigation here waits for the server.
export const instant = false;

export default function ManagerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <RoleGate role="manager">{children}</RoleGate>
    </Suspense>
  );
}
