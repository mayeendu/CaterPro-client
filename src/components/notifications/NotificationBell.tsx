"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BellOff } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { ApiResponse } from "@/types/catalog";
import type { AppNotification } from "@/types/bookings";

type Feed = { items: AppNotification[]; unread: number };

// Booking updates for the signed-in user. Checks for new ones every minute.
export function NotificationBell({ className }: { className?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const feed = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<ApiResponse<Feed>>("/api/notifications?limit=15").then((r) => r.data),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const markRead = useMutation({
    mutationFn: (id: string) => api(`/api/notifications/${id}/read`, { method: "PATCH" }),
    onSettled: refresh,
  });
  const markAll = useMutation({
    mutationFn: () => api("/api/notifications/read-all", { method: "PATCH" }),
    onSettled: refresh,
  });

  const unread = feed.data?.unread ?? 0;
  const items = feed.data?.items ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className={cn(
          "relative flex size-9 items-center justify-center rounded-full text-leaf outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        )}
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-pomegranate px-1 text-[0.65rem] leading-4 font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <DropdownMenuGroup>
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <p className="font-medium text-foreground">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                className="rounded px-1.5 py-0.5 text-xs text-leaf hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Mark all as read
              </button>
            )}
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="my-0" />
        <div className="max-h-96 overflow-y-auto py-1">
          {feed.isPending ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">Loading…</p>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center px-3 py-8 text-center text-sm text-muted-foreground">
              <BellOff className="mb-2 size-6 text-brass" aria-hidden="true" />
              You&apos;re all caught up. Booking updates appear here.
            </div>
          ) : (
            items.map((n) => (
              <DropdownMenuItem
                key={n._id}
                onClick={() => {
                  if (!n.read) markRead.mutate(n._id);
                  if (n.link) router.push(n.link);
                }}
                className="flex items-start gap-2.5 rounded-none px-3 py-2.5"
              >
                <span
                  aria-hidden="true"
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brass")}
                />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", !n.read && "font-semibold")}>{n.title}</span>
                  <span className="block text-sm whitespace-normal text-muted-foreground">{n.message}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                  {!n.read && <span className="sr-only">Unread</span>}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
