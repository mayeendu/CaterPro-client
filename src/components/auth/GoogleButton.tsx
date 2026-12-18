"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

export function GoogleButton({ enabled, callbackURL, label }: { enabled: boolean; callbackURL: string; label: string }) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (!enabled) {
      toast.error("Google sign-in isn't set up yet. Use your email and password.");
      return;
    }
    setPending(true);
    // If Google sign-in fails after the redirect, BetterAuth sends the visitor back here with ?error=<code>.
    const errorCallbackURL = `/login?redirect=${encodeURIComponent(callbackURL)}`;
    const { error } = await signIn.social({ provider: "google", callbackURL, errorCallbackURL });
    if (error) {
      setPending(false);
      toast.error(error.message ?? "Couldn't reach Google. Try again.");
    }
  }

  return (
    <Button type="button" variant="outline" className="h-10 w-full bg-white" onClick={handleClick} disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
      {label}
    </Button>
  );
}
