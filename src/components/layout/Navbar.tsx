"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { isActive, publicLinks } from "@/config/nav";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { UserAvatar } from "./UserAvatar";
import { UserMenu } from "./UserMenu";
import { useSignOut } from "./useSignOut";

type Variant = "desktop" | "mobile";

function LinkList({ pathname, variant, onNavigate }: { pathname: string | null; variant: Variant; onNavigate?: () => void }) {
  return (
    <>
      {publicLinks.map((link) => {
        const active = pathname !== null && isActive(pathname, link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={
                variant === "desktop"
                  ? cn(
                      "relative rounded-md px-3 py-2 text-[0.95rem] text-ink/75 transition-colors hover:text-leaf",
                      "after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-brass after:opacity-0 after:transition-opacity",
                      active && "font-medium text-leaf after:opacity-100"
                    )
                  : cn(
                      "block rounded-md border-l-2 border-transparent px-3 py-3 text-base hover:bg-muted",
                      active && "border-brass bg-mist/60 font-medium text-leaf"
                    )
              }
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </>
  );
}

function ActiveLinkList(props: { variant: Variant; onNavigate?: () => void }) {
  return <LinkList pathname={usePathname()} {...props} />;
}

// Reading the URL is wrapped in Suspense so dynamic routes can still prerender the navbar.
function NavLinks(props: { variant: Variant; onNavigate?: () => void }) {
  return (
    <Suspense fallback={<LinkList pathname={null} {...props} />}>
      <ActiveLinkList {...props} />
    </Suspense>
  );
}

export function Navbar() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const signOut = useSignOut();
  const user = session?.user;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <ul className="ml-6 hidden items-center gap-1 md:flex">
          <NavLinks variant="desktop" />
        </ul>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="size-9 animate-pulse rounded-full bg-muted" aria-label="Loading account" />
          ) : user ? (
            <>
              <Link href="/dashboard" className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3 text-leaf")}>
                <LayoutDashboard /> Dashboard
              </Link>
              <NotificationBell />
              <UserMenu user={user} />
            </>
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3 text-leaf")}>
                Log in
              </Link>
              <Link href="/register" className={cn(buttonVariants(), "h-9 px-4")}>
                Register
              </Link>
            </>
          )}
        </div>

        {user && <NotificationBell className="ml-auto md:hidden" />}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            aria-label="Open menu"
            className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), !user && "ml-auto", "text-leaf md:hidden")}
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-[85%] gap-0 bg-background p-0">
            <SheetHeader className="border-b px-5 py-4">
              <SheetTitle className="font-heading text-xl font-normal text-leaf">CaterPro</SheetTitle>
            </SheetHeader>

            {user && (
              <div className="flex items-center gap-3 border-b px-5 py-4">
                <UserAvatar name={user.name} image={user.image} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
            )}

            <ul className="flex flex-col p-3">
              <NavLinks variant="mobile" onNavigate={() => setOpen(false)} />
            </ul>

            <div className="mt-auto space-y-2 border-t p-5">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={() => setOpen(false)} className={cn(buttonVariants(), "h-10 w-full")}>
                    <LayoutDashboard /> Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      signOut();
                    }}
                    className={cn(buttonVariants({ variant: "outline" }), "h-10 w-full")}
                  >
                    <LogOut /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/register" onClick={() => setOpen(false)} className={cn(buttonVariants(), "h-10 w-full")}>
                    Register
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={cn(buttonVariants({ variant: "outline" }), "h-10 w-full")}
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
