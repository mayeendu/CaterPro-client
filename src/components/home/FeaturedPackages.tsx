import Link from "next/link";
import { Suspense } from "react";
import { TriangleAlert, UtensilsCrossed } from "lucide-react";
import { PackageCardSkeleton, PackageCardView } from "@/components/catalog/public/PackageCardView";
import { EmptyState } from "@/components/shared/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import { getFeatured } from "@/lib/home-data";
import { RevealItem, RevealList } from "./Reveal";
import { SectionHeading } from "./Section";

async function Grid() {
  let items;
  try {
    items = await getFeatured();
  } catch {
    return <EmptyState icon={TriangleAlert} title="Packages couldn't load" description="We couldn't reach the server. Refresh the page in a moment." />;
  }
  if (items.length === 0) {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title="No packages yet"
        description="Caterers are setting up their menus. Check back soon, or join as a catering partner."
        action={
          <Link href="/contact?topic=partner" className={buttonVariants({ variant: "outline", className: "h-10 px-4" })}>
            Become a Catering Partner
          </Link>
        }
      />
    );
  }
  return (
    <RevealList className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((pkg) => (
        <RevealItem key={pkg._id} className="h-full">
          <PackageCardView pkg={pkg} />
        </RevealItem>
      ))}
    </RevealList>
  );
}

export function FeaturedPackages() {
  return (
    <section aria-labelledby="featured-heading" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading
        id="featured-heading"
        title="Packages people are booking"
        description="The most requested menus right now, each with a fixed price per guest."
        action={
          <Link href="/packages" className={buttonVariants({ variant: "outline", className: "h-10 shrink-0 bg-white px-4" })}>
            See all packages
          </Link>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading packages">
            {Array.from({ length: 6 }, (_, i) => (
              <PackageCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <Grid />
      </Suspense>
    </section>
  );
}
