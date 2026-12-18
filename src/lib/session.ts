import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { connectMongo } from "./db";
import type { Role } from "@/types/roles";

// One session lookup per request, shared by layouts and pages.
export const getSession = cache(async () => {
  const requestHeaders = await headers();
  await connectMongo();
  return auth.api.getSession({ headers: requestHeaders });
});

// True when the signed-in user can sign in with a password (not only with Google).
export async function hasPasswordLogin() {
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  return accounts.some((a) => a.providerId === "credential");
}

export async function requireUser(currentPath = "/dashboard") {
  const session = await getSession();
  if (!session) redirect(`/login?redirect=${encodeURIComponent(currentPath)}`);
  return session;
}

export async function requireRole(role: Role, currentPath: string) {
  const session = await requireUser(currentPath);
  if (session.user.role !== role) redirect("/unauthorized");
  return session;
}
