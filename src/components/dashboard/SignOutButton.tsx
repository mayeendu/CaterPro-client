"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { clearApiToken } from "@/lib/api";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    await signOut();
    clearApiToken();
    toast.success("Logged out");
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={handleSignOut} disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <LogOut />}
      Log out
    </Button>
  );
}
