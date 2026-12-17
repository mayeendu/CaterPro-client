"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import type { ApiResponse, Paginated } from "@/types/catalog";
import type { AdminUser } from "@/types/admin";

export type AdminFilterValues = { manager: string; paymentStatus: string; from: string; to: string };
export const EMPTY_FILTERS: AdminFilterValues = { manager: "", paymentStatus: "", from: "", to: "" };

const ALL = "all";
const PAYMENT_ITEMS = [
  { value: ALL, label: "Any payment status" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Payment failed" },
  { value: "refunded", label: "Refunded" },
];

// Caterer, payment status and event date range for the admin's booking list.
export function AdminBookingFilters({ value, onChange }: { value: AdminFilterValues; onChange: (next: AdminFilterValues) => void }) {
  const managers = useQuery({
    queryKey: ["admin", "users", "manager-options"],
    queryFn: () => api<ApiResponse<Paginated<AdminUser>>>("/api/admin/users?role=manager&limit=50").then((r) => r.data.items),
  });
  const managerItems = [
    { value: ALL, label: "All caterers" },
    ...(managers.data ?? []).map((m) => ({ value: m._id, label: m.businessName ? `${m.businessName} (${m.name})` : m.name })),
  ];
  const set = (patch: Partial<AdminFilterValues>) => onChange({ ...value, ...patch });
  const dirty = Object.values(value).some(Boolean);

  return (
    <div className="mb-5 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_0.8fr_0.8fr_auto] xl:items-end">
      <div className="space-y-1.5">
        <Label htmlFor="filter-manager">Caterer</Label>
        <Select items={managerItems} value={value.manager || ALL} onValueChange={(v) => set({ manager: !v || v === ALL ? "" : String(v) })}>
          <SelectTrigger id="filter-manager" size="lg" className="w-full bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {managerItems.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-payment">Payment</Label>
        <Select items={PAYMENT_ITEMS} value={value.paymentStatus || ALL} onValueChange={(v) => set({ paymentStatus: !v || v === ALL ? "" : String(v) })}>
          <SelectTrigger id="filter-payment" size="lg" className="w-full bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_ITEMS.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-from">Event from</Label>
        <Input id="filter-from" type="date" className="h-10 bg-white" value={value.from} max={value.to || undefined} onChange={(e) => set({ from: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="filter-to">Event to</Label>
        <Input id="filter-to" type="date" className="h-10 bg-white" value={value.to} min={value.from || undefined} onChange={(e) => set({ to: e.target.value })} />
      </div>
      <Button variant="ghost" className="h-10 text-leaf" disabled={!dirty} onClick={() => onChange(EMPTY_FILTERS)}>
        Clear filters
      </Button>
    </div>
  );
}
