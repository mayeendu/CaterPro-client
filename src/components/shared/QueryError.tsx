"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";

// Shown in place of a list or panel whose data failed to load.
export function QueryError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border bg-white px-6 py-12 text-center">
      <TriangleAlert className="size-8 text-brass" aria-hidden="true" />
      <p className="mt-3 font-medium text-ink">This couldn&apos;t load</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{errorMessage(error)}</p>
      <Button variant="outline" className="mt-5 h-9 px-3" onClick={retry}>
        <RotateCcw /> Try again
      </Button>
    </div>
  );
}
