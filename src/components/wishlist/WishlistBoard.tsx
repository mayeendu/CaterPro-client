"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PackageCardSkeleton, PackageCardView } from "@/components/catalog/public/PackageCardView";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { pluralize } from "@/lib/format";
import type { ApiResponse } from "@/types/catalog";
import type { WishlistEntry } from "@/types/wishlist";
import { useToggleWishlist } from "./useWishlist";

export function WishlistBoard() {
  const query = useQuery({
    queryKey: ["wishlist", "list"],
    queryFn: async () => (await api<ApiResponse<WishlistEntry[]>>("/api/wishlist")).data,
  });
  const toggle = useToggleWishlist();
  const browse = (
    <Link href="/dashboard/customer/packages" className={buttonVariants({ className: "h-10 px-4" })}>
      Explore packages
    </Link>
  );

  const available = query.data?.filter((e) => e.available) ?? [];
  const unavailable = query.data?.filter((e) => !e.available) ?? [];

  return (
    <>
      <PageHeader
        title="Wishlist"
        description={query.data?.length ? `${pluralize(query.data.length, "saved package")}. Tap the heart on any package to add or remove it.` : "Packages you save appear here, so you can compare them and book later."}
      />
      {query.isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <PackageCardSkeleton key={i} />
          ))}
        </div>
      ) : query.isError ? (
        <QueryError error={query.error} retry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState icon={Heart} title="No saved packages yet" description="Tap the heart on a package to save it here while you decide." action={browse} />
      ) : (
        <>
          {available.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {available.map((e) => (
                <PackageCardView key={e.package._id} pkg={e.package} />
              ))}
            </div>
          )}
          {unavailable.length > 0 && (
            <section aria-labelledby="unavailable-heading" className="mt-10">
              <h2 id="unavailable-heading" className="text-lg text-leaf">
                Not available right now
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">The caterer paused these packages. They come back here if they&apos;re offered again.</p>
              <ul className="mt-4 divide-y rounded-xl border bg-white">
                {unavailable.map((e) => (
                  <li key={e.package._id} className="flex items-center gap-4 p-4">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-mist opacity-70">
                      {e.package.image && <RemoteImage src={e.package.image} alt="" fill sizes="56px" className="object-cover grayscale" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{e.package.name}</p>
                      <p className="text-sm text-muted-foreground">{e.package.category?.name ?? "Package"}</p>
                    </div>
                    <Button
                      variant="ghost"
                      className="h-9 px-3 text-muted-foreground"
                      disabled={toggle.isPending}
                      onClick={() =>
                        toggle.mutate(
                          { packageId: e.package._id, save: false },
                          { onError: (error) => toast.error(errorMessage(error, "It couldn't be removed")) }
                        )
                      }
                    >
                      <Trash2 /> Remove
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
