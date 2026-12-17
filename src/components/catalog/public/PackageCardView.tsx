import Link from "next/link";
import { Users } from "lucide-react";
import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { buttonVariants } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PackageCard } from "@/types/catalog";

// Package card used on the catalogue and the home page. Every card has the same size.
export function PackageCardView({ pkg, priority = false }: { pkg: PackageCard; priority?: boolean }) {
  const href = `/packages/${pkg._id}`;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-[0_14px_36px_-18px_rgba(22,58,43,0.45)]">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-mist" tabIndex={-1} aria-hidden="true">
        {pkg.image && (
          <RemoteImage
            src={pkg.image}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </Link>
      <WishlistButton packageId={pkg._id} packageName={pkg.name} />
      <div className="flex flex-1 flex-col p-5">
        {pkg.category && (
          <p className="flex items-center gap-1.5 text-sm text-brass">
            <CategoryIcon name={pkg.category.icon} className="size-4" />
            {pkg.category.name}
          </p>
        )}
        <h3 className="mt-2 line-clamp-1 text-xl text-leaf">
          <Link href={href} className="hover:underline">
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink/75">{pkg.description}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-lg font-semibold text-ink">
              {formatBDT(pkg.pricePerPerson)}
              <span className="text-sm font-normal text-muted-foreground"> per guest</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <Users className="size-3.5" aria-hidden="true" /> Minimum {pkg.minGuests} guests
            </p>
          </div>
          <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "h-9 shrink-0 px-3")}>
            View details
            <span className="sr-only">: {pkg.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PackageCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border bg-white">
      <div className="aspect-[4/3] animate-pulse bg-mist" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-1/3 animate-pulse rounded bg-mist" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-mist" />
        <div className="h-4 w-full animate-pulse rounded bg-mist" />
        <div className="h-10 w-1/2 animate-pulse rounded bg-mist" />
      </div>
    </div>
  );
}
