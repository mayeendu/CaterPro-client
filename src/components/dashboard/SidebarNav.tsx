"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { dashboardLinks, isActive } from "@/config/nav";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/roles";

export function SidebarNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {dashboardLinks[role].map(({ href, label, icon: Icon, exact }) => {
        const active = isActive(pathname, href, exact);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[0.95rem] text-[#cfdcd3] transition-colors hover:bg-white/5 hover:text-white",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass",
                active && "bg-white/10 font-medium text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-brass"
              )}
            >
              <Icon className={cn("size-[18px] shrink-0", active ? "text-brass" : "text-[#9fb5a8]")} aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
