import { Logo } from "@/components/shared/Logo";
import { roleLabels } from "@/config/nav";
import type { Role } from "@/types/roles";
import { SidebarNav } from "./SidebarNav";

export function SidebarContents({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-leaf-deep text-[#cfdcd3]">
      <div className="flex h-16 items-center px-5">
        <Logo tone="light" />
      </div>
      <p className="px-5 pt-4 pb-2 text-xs text-[#9fb5a8]">{roleLabels[role]} workspace</p>
      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 pb-6">
        <SidebarNav role={role} onNavigate={onNavigate} />
      </nav>
    </div>
  );
}

export function Sidebar({ role }: { role: Role }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 lg:block">
      <SidebarContents role={role} />
    </aside>
  );
}
