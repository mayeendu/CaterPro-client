"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, PackageOpen, Pencil, Plus, Search, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { PackageStatusBadge } from "@/components/catalog/PackageStatusBadge";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { api, errorMessage, publicApi } from "@/lib/api";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiResponse, Category, PackageCard, Paginated } from "@/types/catalog";
import { PackageDetailsDialog } from "./PackageDetailsDialog";

type Mode = "manager" | "admin";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "available", label: "Available" },
  { value: "unavailable", label: "Unavailable" },
  { value: "hidden", label: "Hidden by admin" },
];

const COPY = {
  manager: {
    title: "My packages",
    description: "Create packages with their full menu, set prices, and choose which ones customers can book.",
    deleteText: "Customers won't see it anymore. Bookings already made keep their package details.",
  },
  admin: {
    title: "All packages",
    description: "Every package on CaterPro. Hide misleading ones from customers, edit details, or remove them.",
    deleteText:
      "The package disappears for everyone, including its manager. Bookings already made keep their package details.",
  },
};

export function PackagesManager({ mode }: { mode: Mode }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<PackageCard | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim());
  const base = `/dashboard/${mode}/packages`;

  const params = new URLSearchParams({ page: String(page), limit: "10", status });
  if (debouncedSearch) params.set("search", debouncedSearch);
  if (category) params.set("category", category);

  const list = useQuery({
    queryKey: ["packages", "manage", params.toString()],
    queryFn: () => api<ApiResponse<Paginated<PackageCard>>>(`/api/packages/manage?${params}`).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => publicApi<ApiResponse<Category[]>>("/api/categories").then((r) => r.data),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["packages"] });

  const setAvailability = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      api(`/api/packages/${id}/availability`, { method: "PATCH", body: JSON.stringify({ isAvailable }) }),
    onSuccess: (_d, v) => {
      toast.success(v.isAvailable ? "Package is open for bookings" : "Package is now unavailable");
      refresh();
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't change availability")),
  });

  const setVisibility = useMutation({
    mutationFn: ({ id, hiddenByAdmin }: { id: string; hiddenByAdmin: boolean }) =>
      api(`/api/packages/${id}/visibility`, { method: "PATCH", body: JSON.stringify({ hiddenByAdmin }) }),
    onSuccess: (_d, v) => {
      toast.success(v.hiddenByAdmin ? "Package hidden from customers" : "Package visible again");
      refresh();
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't change visibility")),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/packages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Package deleted");
      setDeleting(null);
      refresh();
    },
    onError: (error) => {
      toast.error(errorMessage(error, "Couldn't delete the package"));
      setDeleting(null);
    },
  });

  const categoryItems = [{ value: "", label: "All categories" }, ...(categories.data ?? []).map((c) => ({ value: c._id, label: c.name }))];
  const filtered = Boolean(debouncedSearch) || status !== "all" || Boolean(category);
  const data = list.data;

  return (
    <>
      <PageHeader
        title={COPY[mode].title}
        description={COPY[mode].description}
        actions={
          mode === "manager" ? (
            <Link href={`${base}/new`} className={cn(buttonVariants(), "h-10 px-4")}>
              <Plus /> New package
            </Link>
          ) : undefined
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_13rem_13rem]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by package name"
            aria-label="Search packages by name"
            className="h-10 bg-white pl-9"
          />
        </div>
        <Select
          items={categoryItems}
          value={category}
          onValueChange={(v) => {
            setCategory(v ?? "");
            setPage(1);
          }}
        >
          <SelectTrigger size="lg" className="w-full bg-white" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryItems.map((c) => (
              <SelectItem key={c.value || "all"} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={STATUS_OPTIONS}
          value={status}
          onValueChange={(v) => {
            setStatus(v ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger size="lg" className="w-full bg-white" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {list.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : list.isError ? (
        <QueryError error={list.error} retry={() => list.refetch()} />
      ) : data && data.items.length === 0 ? (
        filtered ? (
          <EmptyState
            icon={Search}
            title="No packages match"
            description="Try another name, or clear the filters to see every package."
            action={
              <Button
                variant="outline"
                className="h-10 px-4"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setCategory("");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={PackageOpen}
            title={mode === "manager" ? "You haven't created a package yet" : "No packages yet"}
            description={
              mode === "manager"
                ? "Create your first package with its menu and price per guest. Customers can book it as soon as it's available."
                : "Packages appear here once catering managers create them."
            }
            action={
              mode === "manager" ? (
                <Link href={`${base}/new`} className={cn(buttonVariants(), "h-10 px-4")}>
                  <Plus /> Create a package
                </Link>
              ) : undefined
            }
          />
        )
      ) : data ? (
        <>
          <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
            {pluralize(data.total, "package")}
            {filtered ? " match" : ""}
          </p>
          <ul className={cn("space-y-3 transition-opacity", list.isPlaceholderData && "opacity-60")}>
            {data.items.map((pkg) => (
              <li key={pkg._id} className="flex flex-col gap-4 rounded-xl border bg-white p-3 sm:flex-row sm:items-center">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-mist sm:w-32">
                  {pkg.image && <RemoteImage src={pkg.image} alt="" fill sizes="(min-width: 640px) 128px, 100vw" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-sans text-base font-semibold text-ink">{pkg.name}</h2>
                    <PackageStatusBadge isAvailable={pkg.isAvailable} hiddenByAdmin={pkg.hiddenByAdmin} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {pkg.category?.name ?? "No category"}
                    {mode === "admin" && pkg.manager ? `, by ${pkg.manager.name}` : ""}
                  </p>
                  <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span>
                      <span className="font-semibold text-leaf">{formatBDT(pkg.pricePerPerson)}</span> per guest
                    </span>
                    <span>From {pluralize(pkg.minGuests, "guest")}</span>
                    <span className="flex items-center gap-1">
                      <UtensilsCrossed className="size-3.5 text-brass" aria-hidden="true" /> {pluralize(pkg.menuCount, "menu item")}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <label className="flex items-center gap-2 px-2 py-1 text-sm">
                    <Switch
                      checked={pkg.isAvailable}
                      disabled={setAvailability.isPending}
                      onCheckedChange={(checked) => setAvailability.mutate({ id: pkg._id, isAvailable: checked })}
                      aria-label={`${pkg.name} open for bookings`}
                    />
                    Bookable
                  </label>
                  <div className="flex flex-wrap gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setViewing(pkg._id)}>
                      <Eye /> Menu
                    </Button>
                    <Link href={`${base}/${pkg._id}/edit`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
                      <Pencil /> Edit
                    </Link>
                    {mode === "admin" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={setVisibility.isPending}
                        onClick={() => setVisibility.mutate({ id: pkg._id, hiddenByAdmin: !pkg.hiddenByAdmin })}
                      >
                        {pkg.hiddenByAdmin ? <Eye /> : <EyeOff />} {pkg.hiddenByAdmin ? "Unhide" : "Hide"}
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeleting(pkg)}
                    >
                      <Trash2 /> {mode === "admin" ? "Remove" : "Delete"}
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination className="mt-6" page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      ) : null}

      <PackageDetailsDialog packageId={viewing} onOpenChange={(open) => !open && setViewing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`${mode === "admin" ? "Remove" : "Delete"} ${deleting?.name ?? "package"}?`}
        description={COPY[mode].deleteText}
        confirmLabel={mode === "admin" ? "Remove package" : "Delete package"}
        pending={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting._id)}
      />
    </>
  );
}
