import { requireRole } from "@/lib/session";

export default async function ManagerDashboardLayout({ children }: { children: React.ReactNode }) {
  await requireRole("manager", "/dashboard/manager");
  return <>{children}</>;
}
