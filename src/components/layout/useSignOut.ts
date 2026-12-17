"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api";

export function useSignOut() {
  const router = useRouter();
  return async function handleSignOut() {
    await signOut();
    clearApiToken();
    toast.success("Logged out");
    router.replace("/");
    router.refresh();
  };
}
