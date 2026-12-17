import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { dashboardPathFor } from "@/types/roles";

// Signed-in users have no reason to see login or register.
// Renders nothing; runs next to the form so the form isn't held back.
export async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session) redirect(dashboardPathFor(session.user.role));
  return null;
}
