"use client";

import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

const emailSchema = z.email();

// UI only: the brief asks for the form, not a mailing list.
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!emailSchema.safeParse(email.trim()).success) {
      setError("Enter a valid email address");
      return;
    }
    setError(null);
    setEmail("");
    toast.success("Subscribed. New packages and seasonal menus will reach your inbox.");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <label htmlFor="newsletter-email" className="text-sm text-[#cfdcd3]">
        Your email
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "newsletter-error" : undefined}
          placeholder="you@example.com"
          className="h-10 min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/45 focus-visible:border-brass focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brass/40"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-md bg-brass px-4 text-sm font-medium text-ink transition-colors hover:bg-[#c9973c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          Subscribe
        </button>
      </div>
      {error && (
        <p id="newsletter-error" className="text-sm text-[#f3b4bf]">
          {error}
        </p>
      )}
    </form>
  );
}
