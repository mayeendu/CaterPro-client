"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { roleLabels } from "@/config/nav";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/roles";
import { SidebarNav } from "./SidebarNav";
import { Logo } from "@/components/shared/Logo";

export function MobileSidebar({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open dashboard menu"
        className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "text-leaf lg:hidden")}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 border-none bg-leaf-deep p-0 text-[#cfdcd3]">
        <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
        <div className="flex h-16 items-center px-5">
          <Logo tone="light" />
        </div>
        <p className="px-5 pt-4 pb-2 text-xs text-[#9fb5a8]">{roleLabels[role]} workspace</p>
        <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 pb-6">
          <SidebarNav role={role} onNavigate={() => setOpen(false)} />
        </nav>
      </SheetContent>
    </Sheet>
  );
}
