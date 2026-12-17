"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PACKAGE_SORTS, type Category } from "@/types/catalog";
import { useCatalogTransition } from "./CatalogTransition";

const FILTER_KEYS = ["search", "category", "minPrice", "maxPrice", "sort"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

// Search, category, price range and sort. Every change goes to the URL; the server does the filtering.
export function PackageFilters({ categories }: { categories: Pick<Category, "_id" | "name">[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isPending, startTransition } = useCatalogTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const priceError =
    minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)
      ? "Minimum can't be more than maximum"
      : null;

  function apply(changes: Partial<Record<FilterKey, string>>) {
    if (timer.current) clearTimeout(timer.current);
    // Start from the URL as it is now, so quick successive changes don't undo each other.
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  function applyLater(changes: Partial<Record<FilterKey, string>>) {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(changes), 400);
  }

  function clearAll() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    apply(Object.fromEntries(FILTER_KEYS.map((k) => [k, ""])));
  }

  const categoryItems = [{ value: "", label: "All categories" }, ...categories.map((c) => ({ value: c._id, label: c.name }))];
  const sortItems = PACKAGE_SORTS.map((s) => ({ value: s.value, label: s.label }));
  const hasFilters = FILTER_KEYS.some((k) => searchParams.get(k));

  return (
    <div className="rounded-xl border bg-white p-4 sm:p-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-1.5 md:col-span-2 xl:col-span-1">
          <Label htmlFor="filter-search">Package name</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="filter-search"
              type="search"
              value={search}
              placeholder="Search packages"
              className="h-10 bg-white pl-9"
              onChange={(e) => {
                setSearch(e.target.value);
                applyLater({ search: e.target.value.trim() });
              }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-category">Category</Label>
          <Select items={categoryItems} value={searchParams.get("category") ?? ""} onValueChange={(v) => apply({ category: v ?? "" })}>
            <SelectTrigger id="filter-category" size="lg" className="w-full bg-white">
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
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium">Price per guest (BDT)</legend>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min"
              aria-label="Minimum price per guest"
              aria-invalid={Boolean(priceError)}
              value={minPrice}
              className="h-10 bg-white"
              onChange={(e) => {
                const value = e.target.value;
                setMinPrice(value);
                if (!(value && maxPrice && Number(value) > Number(maxPrice))) applyLater({ minPrice: value, maxPrice });
              }}
            />
            <span className="text-muted-foreground" aria-hidden="true">
              to
            </span>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max"
              aria-label="Maximum price per guest"
              aria-invalid={Boolean(priceError)}
              value={maxPrice}
              className="h-10 bg-white"
              onChange={(e) => {
                const value = e.target.value;
                setMaxPrice(value);
                if (!(minPrice && value && Number(minPrice) > Number(value))) applyLater({ minPrice, maxPrice: value });
              }}
            />
          </div>
          {priceError && (
            <p role="alert" className="text-sm text-destructive">
              {priceError}
            </p>
          )}
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="filter-sort">Sort by</Label>
          <Select items={sortItems} value={searchParams.get("sort") ?? "newest"} onValueChange={(v) => apply({ sort: v === "newest" ? "" : (v ?? "") })}>
            <SelectTrigger id="filter-sort" size="lg" className="w-full bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortItems.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {(hasFilters || isPending) && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
          <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
            {isPending && (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Updating results
              </>
            )}
          </p>
          {hasFilters && (
            <Button type="button" variant="ghost" className="h-9 px-3 text-leaf" onClick={clearAll}>
              <X /> Clear filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
