import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { ArrowLeft, CalendarCheck, ChefHat, CreditCard, MapPin, Phone, Users } from "lucide-react";
import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { PrintedMenu } from "@/components/catalog/PrintedMenu";
import { PackageGallery } from "@/components/catalog/public/PackageGallery";
import { PackageReviews } from "@/components/reviews/PackageReviews";
import { Stars } from "@/components/reviews/Stars";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { buttonVariants } from "@/components/ui/button";
import { ApiRequestError, publicApi } from "@/lib/api";
import { formatBDT, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiResponse, PackageDetail } from "@/types/catalog";

async function getPackage(id: string) {
  try {
    return (await publicApi<ApiResponse<PackageDetail>>(`/api/packages/${encodeURIComponent(id)}`)).data;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
}

// Titles change rarely, so the metadata is cached; the page itself always shows live data.
export async function generateMetadata({ params }: PageProps<"/packages/[id]">): Promise<Metadata> {
  "use cache";
  cacheLife("hours");
  const { id } = await params;
  const pkg = await getPackage(id).catch(() => null);
  return pkg ? { title: pkg.name, description: pkg.description.slice(0, 155) } : { title: "Catering package" };
}

function DetailsSkeleton() {
  return (
    <div className="grid animate-pulse gap-10 lg:grid-cols-2">
      <div className="aspect-[4/3] rounded-xl bg-mist" />
      <div className="space-y-4">
        <div className="h-5 w-1/3 rounded bg-mist" />
        <div className="h-10 w-3/4 rounded bg-mist" />
        <div className="h-24 rounded bg-mist" />
        <div className="h-32 rounded-xl bg-mist" />
      </div>
    </div>
  );
}

async function PackageDetails({ params }: { params: PageProps<"/packages/[id]">["params"] }) {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) notFound();

  const business = pkg.business ?? {};
  const caterer = business.businessName || pkg.manager?.name || "CaterPro caterer";
  const exampleGuests = Math.max(pkg.minGuests, 100);

  return (
    <>
      <div className="grid gap-10 lg:grid-cols-2">
        <PackageGallery images={pkg.images} name={pkg.name} />

        <div>
          {pkg.category && (
            <p className="flex items-center gap-1.5 text-brass">
              <CategoryIcon name={pkg.category.icon} className="size-4" />
              {pkg.category.name}
            </p>
          )}
          <h1 className="mt-2 text-4xl text-leaf sm:text-5xl">{pkg.name}</h1>
          <p className="mt-2 text-muted-foreground">by {caterer}</p>
          {pkg.rating && pkg.rating.count > 0 && pkg.rating.average !== null && (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm text-ink/80 hover:text-leaf">
              <Stars value={pkg.rating.average} />
              {pkg.rating.average.toFixed(1)} from {pluralize(pkg.rating.count, "review")}
            </a>
          )}

          <div className="mt-6 rounded-xl border bg-white p-5">
            <p className="text-3xl font-semibold text-ink">
              {formatBDT(pkg.pricePerPerson)}
              <span className="text-base font-normal text-muted-foreground"> per guest</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
              <Users className="size-4" aria-hidden="true" /> Minimum {pluralize(pkg.minGuests, "guest")}
            </p>
            <p className="mt-4 rounded-md bg-mist/60 px-3 py-2 text-sm text-ink/85">
              For {exampleGuests} guests you&apos;d pay {formatBDT(pkg.pricePerPerson * exampleGuests)} in total. The price is
              fixed: no quotes, no haggling.
            </p>
            <Link href={`/packages/${pkg._id}/book`} className={cn(buttonVariants(), "mt-5 h-11 w-full text-base")}>
              Book this package
            </Link>
            <WishlistButton packageId={pkg._id} packageName={pkg.name} variant="full" className="mt-2 w-full" />
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CalendarCheck className="size-4 shrink-0 text-leaf" aria-hidden="true" /> The caterer confirms your date before anything is due
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="size-4 shrink-0 text-leaf" aria-hidden="true" /> You pay in full only after the event is served
              </li>
            </ul>
          </div>

          <h2 className="mt-8 text-xl text-leaf">About this package</h2>
          <p className="mt-2 whitespace-pre-line text-ink/85">{pkg.description}</p>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-labelledby="menu-heading">
          <h2 id="menu-heading" className="mb-4 text-2xl text-leaf">
            What&apos;s on the menu
          </h2>
          <PrintedMenu title={pkg.name} subtitle={`${pluralize(pkg.menuItems.length, "dish", "dishes")}, all included`} items={pkg.menuItems} />
        </section>

        <div className="space-y-6">
          {pkg.additionalInfo && (
            <section className="rounded-xl border bg-white p-5">
              <h2 className="text-xl text-leaf">Good to know</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-ink/85">{pkg.additionalInfo}</p>
            </section>
          )}
          <section className="rounded-xl border bg-white p-5">
            <h2 className="text-xl text-leaf">Your caterer</h2>
            <div className="mt-4 flex items-center gap-3">
              <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-mist text-leaf">
                {business.image || pkg.manager?.image ? (
                  <RemoteImage src={(business.image || pkg.manager?.image) as string} alt="" fill sizes="48px" className="object-cover" />
                ) : (
                  <ChefHat className="size-6" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="font-semibold">{caterer}</p>
                {business.businessName && pkg.manager?.name && <p className="text-sm text-muted-foreground">Managed by {pkg.manager.name}</p>}
              </div>
            </div>
            {business.description && <p className="mt-3 text-sm text-ink/85">{business.description}</p>}
            {(business.address || business.phone) && (
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {business.address && (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {business.address}
                  </li>
                )}
                {business.phone && (
                  <li className="flex items-center gap-2">
                    <Phone className="size-4 shrink-0" aria-hidden="true" /> {business.phone}
                  </li>
                )}
              </ul>
            )}
          </section>
        </div>
      </div>

      <PackageReviews packageId={pkg._id} />
    </>
  );
}

export default function PackageDetailsPage({ params }: PageProps<"/packages/[id]">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link href="/packages" className={buttonVariants({ variant: "ghost", className: "mb-6 -ml-2.5 h-9 text-leaf" })}>
        <ArrowLeft /> All packages
      </Link>
      <Suspense fallback={<DetailsSkeleton />}>
        <PackageDetails params={params} />
      </Suspense>
    </div>
  );
}
