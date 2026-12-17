import { getSession } from "@/lib/session";
import { PageHeader } from "./PageHeader";
import { ApiCheck } from "./ApiCheck";

const titles = { customer: "Overview", manager: "Overview", admin: "Platform overview" };

// Temporary overview content until each dashboard's real overview is built.
export async function DashboardPlaceholder({ role }: { role: keyof typeof titles }) {
  const session = await getSession();
  return (
    <>
      <PageHeader
        title={titles[role]}
        description={`Signed in as ${session?.user.email}. Statistics and recent activity appear here in a later phase.`}
      />
      <ApiCheck />
    </>
  );
}
