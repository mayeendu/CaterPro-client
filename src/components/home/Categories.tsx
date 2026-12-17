import Link from "next/link";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { pluralize } from "@/lib/format";
import { getCategories } from "@/lib/home-data";
import { RevealItem, RevealList } from "./Reveal";
import { SectionHeading } from "./Section";

async function List() {
  const categories = await getCategories().catch(() => []);
  if (categories.length === 0) return <p className="text-muted-foreground">Categories will appear here once caterers add their first menus.</p>;
  const sorted = [...categories].sort((a, b) => (b.packageCount ?? 0) - (a.packageCount ?? 0)).slice(0, 8);
  return (
    <RevealList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {sorted.map((c) => (
        <RevealItem key={c._id} className="h-full">
          <Link
            href={`/packages?category=${c._id}`}
            className="group flex h-full flex-col rounded-xl border bg-white p-5 transition-colors hover:border-leaf/40 hover:bg-mist/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="flex size-11 items-center justify-center rounded-lg bg-mist text-leaf transition-colors group-hover:bg-leaf group-hover:text-white">
              <CategoryIcon name={c.icon} className="size-5" />
            </span>
            <span className="mt-4 text-lg font-semibold text-ink">{c.name}</span>
            <span className="mt-1 line-clamp-2 text-sm text-ink/65">{c.description}</span>
            <span className="mt-auto pt-4 text-sm font-medium text-leaf">{pluralize(c.packageCount ?? 0, "package")}</span>
          </Link>
        </RevealItem>
      ))}
    </RevealList>
  );
}

export function Categories() {
  return (
    <section aria-labelledby="categories-heading" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading id="categories-heading" title="Catering for every occasion" description="Start from the kind of event you're planning." />
      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        }
      >
        <List />
      </Suspense>
    </section>
  );
}
