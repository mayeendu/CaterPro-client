import Link from "next/link";
import { Suspense } from "react";
import { SearchX, TriangleAlert, UtensilsCrossed } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { buttonVariants } from "@/components/ui/button";
import { ApiRequestError, errorMessage, publicApi } from "@/lib/api";
import { pluralize } from "@/lib/format";
import type { ApiResponse, Category, PackageCard, Paginated } from "@/types/catalog";
import { CatalogResultsFrame, CatalogTransition } from "./CatalogTransition";
import { PackageCardSkeleton, PackageCardView } from "./PackageCardView";
import { PackageFilters } from "./PackageFilters";

type SearchParams = Record<string, string | string[] | undefined>;
const FORWARDED = ["search", "category", "minPrice", "maxPrice", "sort", "page"];
const PAGE_SIZE = 9;

function toQuery(searchParams: SearchParams) {
  const params = new URLSearchParams();
  for (const key of FORWARDED) {
    const value = searchParams[key];
    if (typeof value === "string" && value.trim()) params.set(key, value.trim());
  }
  return params;
}

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <PackageCardSkeleton key={i} />
      ))}
    </div>
  );
}

async function Filters() {
  const categories = await publicApi<ApiResponse<Category[]>>("/api/categories")
    .then((r) => r.data)
    .catch(() => []);
  return <PackageFilters categories={categories} />;
}

async function Results({ searchParams, basePath }: { searchParams: Promise<SearchParams>; basePath: string }) {
  const params = toQuery(await searchParams);
  params.set("limit", String(PAGE_SIZE));

  let data: Paginated<PackageCard>;
  try {
    data = (await publicApi<ApiResponse<Paginated<PackageCard>>>(`/api/packages?${params}`)).data;
  } catch (error) {
    const badFilter = error instanceof ApiRequestError && error.status === 400;
    return (
      <EmptyState
        icon={TriangleAlert}
        title={badFilter ? "Those filters don't work together" : "Packages couldn't load"}
        description={badFilter ? errorMessage(error) : "We couldn't reach the server. Refresh the page in a moment."}
        action={
          <Link href={basePath} className={buttonVariants({ variant: "outline", className: "h-10 px-4" })}>
            Clear filters
          </Link>
        }
      />
    );
  }

  const filtered = ["search", "category", "minPrice", "maxPrice"].some((k) => params.has(k));
  if (data.items.length === 0) {
    return filtered ? (
      <EmptyState
        icon={SearchX}
        title="No packages match these filters"
        description="Try a wider price range or another category, or clear the filters to see every package."
        action={
          <Link href={basePath} className={buttonVariants({ variant: "outline", className: "h-10 px-4" })}>
            Clear filters
          </Link>
        }
      />
    ) : (
      <EmptyState
        icon={UtensilsCrossed}
        title="No packages yet"
        description="Caterers are setting up their menus. Check back soon."
      />
    );
  }

  const hrefFor = (page: number) => {
    const next = new URLSearchParams(params);
    next.delete("limit");
    if (page > 1) next.set("page", String(page));
    else next.delete("page");
    const query = next.toString();
    return query ? `${basePath}?${query}` : basePath;
  };
  const first = (data.page - 1) * data.limit + 1;
  const last = first + data.items.length - 1;

  return (
    <>
      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {data.totalPages > 1
          ? `Showing ${first}–${last} of ${pluralize(data.total, "package")}`
          : `${pluralize(data.total, "package")} ${filtered ? "match" : "available"}`}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {data.items.map((pkg, i) => (
          <PackageCardView key={pkg._id} pkg={pkg} priority={i < 3} />
        ))}
      </div>
      <Pagination className="mt-10" page={data.page} totalPages={data.totalPages} hrefFor={hrefFor} />
    </>
  );
}

// The searchable package list. Used at /packages and in the customer dashboard.
export function PackageCatalog({ searchParams, basePath }: { searchParams: Promise<SearchParams>; basePath: string }) {
  return (
    <CatalogTransition>
      <Suspense fallback={<div className="h-[9.5rem] animate-pulse rounded-xl border bg-white md:h-[10.5rem] xl:h-[5.75rem]" />}>
        <Filters />
      </Suspense>
      <div className="mt-6">
        <CatalogResultsFrame>
          <Suspense fallback={<GridSkeleton />}>
            <Results searchParams={searchParams} basePath={basePath} />
          </Suspense>
        </CatalogResultsFrame>
      </div>
    </CatalogTransition>
  );
}
