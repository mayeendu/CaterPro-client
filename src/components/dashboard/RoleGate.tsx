import { requireRole } from "@/lib/session";
import type { Role } from "@/types/roles";

// Server-side role check for a dashboard section.
export async function RoleGate({ role, children }: { role: Role; children: React.ReactNode }) {
  await requireRole(role, `/dashboard/${role}`);
  return <>{children}</>;
}
