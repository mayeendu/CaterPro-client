"use client";

import Link from "next/link";
import { House, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { profilePathFor, roleLabels } from "@/config/nav";
import type { Role } from "@/types/roles";
import { UserAvatar } from "./UserAvatar";
import { useSignOut } from "./useSignOut";

type MenuUser = { name: string; email: string; image?: string | null; role?: string | null };

export function UserMenu({ user, showHome = false }: { user: MenuUser; showHome?: boolean }) {
  const signOut = useSignOut();
  const profilePath = profilePathFor(user.role);
  const role = (user.role ?? "customer") as Role;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar name={user.name} image={user.image} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <div className="px-2 py-2">
            <p className="truncate font-medium text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <p className="mt-1.5 inline-block rounded-full bg-mist px-2 py-0.5 text-xs text-leaf">{roleLabels[role]}</p>
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/dashboard" />}>
            <LayoutDashboard /> Dashboard
          </DropdownMenuItem>
          {profilePath && (
            <DropdownMenuItem render={<Link href={profilePath} />}>
              <UserRound /> Profile
            </DropdownMenuItem>
          )}
          {showHome && (
            <DropdownMenuItem render={<Link href="/" />}>
              <House /> Back to website
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={signOut}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
