import { requireRole } from "@/lib/session";
import type { Role } from "@/types/roles";
import { DashboardShell } from "./DashboardShell";

// Server-side role check, then the dashboard frame for that role.
export async function RoleGate({ role, children }: { role: Role; children: React.ReactNode }) {
  const session = await requireRole(role, `/dashboard/${role}`);
  return (
    <DashboardShell role={role} user={session.user}>
      {children}
    </DashboardShell>
  );
}
