"use client";

import { useQuery } from "@tanstack/react-query";
import { PrintedMenu } from "@/components/catalog/PrintedMenu";
import { PackageStatusBadge } from "@/components/catalog/PackageStatusBadge";
import { QueryError } from "@/components/shared/QueryError";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatBDT, pluralize } from "@/lib/format";
import type { ApiResponse, PackageDetail } from "@/types/catalog";

// Full package with its menu, for managers and admins (also shows unavailable or hidden packages).
export function PackageDetailsDialog({ packageId, onOpenChange }: { packageId: string | null; onOpenChange: (open: boolean) => void }) {
  const details = useQuery({
    queryKey: ["packages", "detail", packageId],
    queryFn: () => api<ApiResponse<PackageDetail>>(`/api/packages/${packageId}`).then((r) => r.data),
    enabled: packageId !== null,
  });
  const pkg = details.data;

  return (
    <Dialog open={packageId !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl text-leaf">{pkg?.name ?? "Package details"}</DialogTitle>
          <DialogDescription>
            {pkg ? `${pkg.category?.name ?? "No category"}, ${formatBDT(pkg.pricePerPerson)} per guest` : "Loading…"}
          </DialogDescription>
        </DialogHeader>

        {details.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : details.isError ? (
          <QueryError error={details.error} retry={() => details.refetch()} />
        ) : pkg ? (
          <div className="space-y-5">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {pkg.images.map((src, i) => (
                <div key={src + i} className="relative aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-md bg-mist">
                  <RemoteImage src={src} alt={`${pkg.name}, photo ${i + 1}`} fill sizes="160px" className="object-cover" />
                </div>
              ))}
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <PackageStatusBadge isAvailable={pkg.isAvailable} hiddenByAdmin={pkg.hiddenByAdmin} />
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Price per guest</dt>
                <dd className="mt-1 font-medium">{formatBDT(pkg.pricePerPerson)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Minimum</dt>
                <dd className="mt-1 font-medium">{pluralize(pkg.minGuests, "guest")}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Manager</dt>
                <dd className="mt-1 font-medium">{pkg.business?.businessName ?? pkg.manager?.name ?? "Unknown"}</dd>
              </div>
            </dl>
            <p className="text-sm whitespace-pre-line text-ink/85">{pkg.description}</p>
            {pkg.additionalInfo && (
              <p className="rounded-md bg-mist/60 p-3 text-sm whitespace-pre-line text-ink/85">{pkg.additionalInfo}</p>
            )}
            <PrintedMenu title="Menu" subtitle={pluralize(pkg.menuItems.length, "item")} items={pkg.menuItems} />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
