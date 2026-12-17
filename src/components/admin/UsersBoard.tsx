"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { QueryError } from "@/components/shared/QueryError";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/types/admin";
import type { ApiResponse, Paginated } from "@/types/catalog";
import { UserDetailsDialog } from "./UserDetailsDialog";
import { useUserActions } from "./useUserActions";

type Mode = "managers" | "customers";
type Pending =
  | { kind: "status"; user: AdminUser; status: "active" | "inactive" }
  | { kind: "role"; user: AdminUser; role: "manager" | "admin" };

const COPY: Record<Mode, { title: string; description: string; role: string; search: string }> = {
  managers: {
    title: "Catering managers",
    description: "Caterers on CaterPro. Deactivating one signs them out and hides their packages from customers.",
    role: "manager",
    search: "Search by name or email",
  },
  customers: {
    title: "Customers",
    description: "Everyone who books through CaterPro. Give a customer manager or admin access from here.",
    role: "customer",
    search: "Search by name or email",
  },
};

function useUsers(role: string, params: Record<string, string | number>) {
  const qs = new URLSearchParams({ role, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)])) });
  return useQuery({
    queryKey: ["admin", "users", qs.toString()],
    queryFn: () => api<ApiResponse<Paginated<AdminUser>>>(`/api/admin/users?${qs}`).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

// "Add a manager": find a registered customer and give them manager access.
function AddManagerDialog({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: (u: AdminUser) => void }) {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim());
  const list = useUsers("customer", { search: debounced, limit: 8 });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-leaf">Add a catering manager</DialogTitle>
          <DialogDescription>The caterer first registers as a customer. Find their account and give it manager access.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or email"
            aria-label="Search customers by name or email"
            className="h-10 bg-white pl-9"
          />
        </div>
        <ul className="max-h-80 divide-y overflow-y-auto rounded-lg border" aria-live="polite">
          {list.isPending ? (
            <li className="p-4 text-sm text-muted-foreground">Loading…</li>
          ) : !list.data?.items.length ? (
            <li className="p-4 text-sm text-muted-foreground">No customer accounts match. Ask the caterer to register first.</li>
          ) : (
            list.data.items.map((u) => (
              <li key={u._id} className="flex items-center justify-between gap-3 p-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar name={u.name} image={u.image} />
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-medium">{u.name}</span>
                    <span className="block truncate text-muted-foreground">{u.email}</span>
                  </span>
                </span>
                <Button size="sm" className="h-8 shrink-0 px-3" onClick={() => onPick(u)}>
                  Make manager
                </Button>
              </li>
            ))
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

export function UsersBoard({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | "active" | "inactive">("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const debounced = useDebouncedValue(search.trim());
  const list = useUsers(copy.role, { search: debounced, status, page, limit: 10 });
  const { setStatus: changeStatus, setRole } = useUserActions(() => setPending(null));
  const data = list.data;

  const confirmCopy = pending
    ? pending.kind === "status"
      ? pending.status === "inactive"
        ? {
            title: `Deactivate ${pending.user.name}?`,
            description:
              mode === "managers"
                ? "They're signed out at once and can't sign in. Their packages disappear from the catalogue until you activate them again."
                : "They're signed out at once and can't sign in until you activate them again.",
            confirm: "Deactivate",
            tone: "danger" as const,
          }
        : { title: `Activate ${pending.user.name}?`, description: "They can sign in again straight away.", confirm: "Activate", tone: "default" as const }
      : {
          title: pending.role === "manager" ? `Make ${pending.user.name} a catering manager?` : `Make ${pending.user.name} an admin?`,
          description:
            pending.role === "manager"
              ? "They can create packages and accept bookings. Their existing customer bookings stay as they are."
              : "Admins can manage every user, package, booking and payment on CaterPro. Only do this for people you trust.",
          confirm: pending.role === "manager" ? "Make manager" : "Make admin",
          tone: pending.role === "admin" ? ("danger" as const) : ("default" as const),
        }
    : null;

  return (
    <>
      <PageHeader
        title={copy.title}
        description={copy.description}
        actions={
          mode === "managers" ? (
            <Button className="h-10 px-4" onClick={() => setAdding(true)}>
              <UserPlus /> Add a manager
            </Button>
          ) : undefined
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter by account status" className="flex gap-1">
          {(["", "active", "inactive"] as const).map((s) => (
            <button
              key={s || "all"}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                status === s ? "border-leaf bg-leaf text-white" : "bg-white text-ink/80 hover:border-leaf/40"
              )}
            >
              {s === "" ? "All" : s === "active" ? "Active" : "Deactivated"}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={copy.search}
            aria-label={copy.search}
            className="h-10 bg-white pl-9"
          />
        </div>
      </div>

      {list.isPending ? (
        <Skeleton className="h-80 rounded-xl" />
      ) : list.isError ? (
        <QueryError error={list.error} retry={() => list.refetch()} />
      ) : data && data.items.length === 0 ? (
        <EmptyState
          icon={debounced ? Search : Users}
          title={debounced || status ? "No accounts match" : mode === "managers" ? "No catering managers yet" : "No customers yet"}
          description={debounced || status ? "Try another name, email or status." : mode === "managers" ? "Add a manager by giving a registered customer manager access." : "Customers appear here when they register."}
        />
      ) : data ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
            {pluralize(data.total, mode === "managers" ? "manager" : "customer")}
          </p>
          <ul className={cn("divide-y rounded-xl border bg-white transition-opacity", list.isPlaceholderData && "opacity-60")}>
            {data.items.map((u) => (
              <li key={u._id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <UserAvatar name={u.name} image={u.image} />
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      <span className="truncate">{mode === "managers" && u.businessName ? u.businessName : u.name}</span>
                      {u.status === "inactive" ? (
                        <Badge className="bg-pomegranate/10 text-pomegranate">Deactivated</Badge>
                      ) : (
                        <Badge className="bg-leaf/10 text-leaf">Active</Badge>
                      )}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {mode === "managers" && u.businessName ? `${u.name}, ` : ""}
                      {u.email}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground md:w-56">
                  {mode === "managers" ? `${pluralize(u.packageCount, "package")}, ${pluralize(u.bookingCount, "booking")}` : pluralize(u.bookingCount, "booking")}
                  <span className="block text-xs">Joined {formatDateTime(u.createdAt)}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Button variant="outline" size="sm" className="h-8 px-3" onClick={() => setOpenId(u._id)}>
                    Details
                  </Button>
                  {mode === "customers" && (
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="h-8 px-3" />}>Change role</DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setPending({ kind: "role", user: u, role: "manager" })}>Make catering manager</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setPending({ kind: "role", user: u, role: "admin" })}>Make admin</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  {u.status === "inactive" ? (
                    <Button size="sm" className="h-8 px-3" onClick={() => setPending({ kind: "status", user: u, status: "active" })}>
                      Activate
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-destructive hover:text-destructive"
                      onClick={() => setPending({ kind: "status", user: u, status: "inactive" })}
                    >
                      Deactivate
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination className="mt-6" page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      ) : null}

      <UserDetailsDialog id={openId} onOpenChange={(o) => !o && setOpenId(null)} />
      <AddManagerDialog
        open={adding}
        onOpenChange={setAdding}
        onPick={(user) => {
          setAdding(false);
          setPending({ kind: "role", user, role: "manager" });
        }}
      />
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        title={confirmCopy?.title ?? ""}
        description={confirmCopy?.description ?? ""}
        confirmLabel={confirmCopy?.confirm ?? "Confirm"}
        cancelLabel="Go back"
        tone={confirmCopy?.tone}
        pending={changeStatus.isPending || setRole.isPending}
        onConfirm={() => {
          if (!pending) return;
          if (pending.kind === "status") changeStatus.mutate({ id: pending.user._id, status: pending.status });
          else setRole.mutate({ id: pending.user._id, role: pending.role });
        }}
      />
    </>
  );
}
