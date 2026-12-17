"use client";

import { createContext, useContext, useTransition, type TransitionStartFunction } from "react";
import { cn } from "@/lib/utils";

const Ctx = createContext<{ isPending: boolean; startTransition: TransitionStartFunction } | null>(null);

// Shares one transition between the filters and the results, so results dim while new ones load.
export function CatalogTransition({ children }: { children: React.ReactNode }) {
  const [isPending, startTransition] = useTransition();
  return <Ctx.Provider value={{ isPending, startTransition }}>{children}</Ctx.Provider>;
}

export function useCatalogTransition() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCatalogTransition must be used inside <CatalogTransition>");
  return ctx;
}

export function CatalogResultsFrame({ children }: { children: React.ReactNode }) {
  const { isPending } = useCatalogTransition();
  return (
    <div aria-busy={isPending} className={cn("transition-opacity", isPending && "pointer-events-none opacity-55")}>
      {children}
    </div>
  );
}
