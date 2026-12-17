import Link from "next/link";
import { House } from "lucide-react";
import { UserMenu } from "@/components/layout/UserMenu";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import type { Role } from "@/types/roles";
import { MobileSidebar } from "./MobileSidebar";
import { Sidebar } from "./Sidebar";

type ShellUser = { name: string; email: string; image?: string | null; role?: string | null };

export function DashboardShell({ role, user, children }: { role: Role; user: ShellUser; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full">
      <Sidebar role={role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <MobileSidebar role={role} />
          <p className="min-w-0 truncate text-sm text-muted-foreground">
            Hello, <span className="font-medium text-foreground">{user.name.split(" ")[0]}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm text-leaf hover:bg-muted sm:flex"
            >
              <House className="size-4" aria-hidden="true" /> Website
            </Link>
            <NotificationBell />
            <UserMenu user={user} showHome />
          </div>
        </header>
        <main id="main" className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
