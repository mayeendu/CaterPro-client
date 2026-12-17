"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, ApiRequestError } from "@/lib/api";

// Temporary: confirms the Express API accepts this user's JWT. Replaced by real dashboards in Phase 2.
export function ApiCheck() {
  const [result, setResult] = useState<string | null>(null);

  async function check() {
    try {
      const data = await api<{ user: { email: string; role: string } }>("/api/users/me");
      setResult(`API recognised you as ${data.user.email} (${data.user.role}).`);
    } catch (err) {
      setResult(err instanceof ApiRequestError ? `API refused: ${err.message}` : "Couldn't reach the API.");
    }
  }

  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={check}>
        Check API connection
      </Button>
      {result && <p className="text-sm text-muted-foreground">{result}</p>}
    </div>
  );
}
