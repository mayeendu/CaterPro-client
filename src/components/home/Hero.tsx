import Link from "next/link";
import { Suspense } from "react";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { buttonVariants } from "@/components/ui/button";
import { PHOTOS } from "@/config/site";
import { formatBDT, pluralize } from "@/lib/format";
import { getFeatured, getPackage, getPublicStats } from "@/lib/home-data";
import { cn } from "@/lib/utils";
import { FOOD_CATEGORIES } from "@/types/catalog";
import { HeroCard, HeroCopy, HeroLine } from "./Reveal";

// A small printed menu of the most booked package, set on the photo: the price is on the menu.
async function MenuCard() {
  const top = (await getFeatured().catch(() => []))[0];
  if (!top) return null;
  const pkg = await getPackage(top._id).catch(() => null);
  if (!pkg) return null;
  const courses = FOOD_CATEGORIES.map((c) => ({ course: c, items: pkg.menuItems.filter((m) => m.foodCategory === c) }))
    .filter((c) => c.items.length)
    .slice(0, 3);
  const caterer = pkg.business?.businessName ?? pkg.manager?.name;

  return (
    <HeroCard className="absolute -bottom-10 left-4 w-[min(19rem,calc(100%-2rem))] sm:-left-10 lg:-left-6 xl:-left-12">
      <Link
        href={`/packages/${pkg._id}`}
        className="relative block rounded-sm bg-[#fbf8ef] px-6 py-6 text-ink shadow-[0_24px_60px_-24px_rgba(10,30,20,0.55)] transition-transform hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-brass/60 focus-visible:outline-none"
      >
        <span className="pointer-events-none absolute inset-2 rounded-[2px] border border-brass/50" aria-hidden="true" />
        <span className="block text-center text-xs text-brass">Most booked this season</span>
        <span className="mt-1 block text-center font-heading text-xl leading-tight text-leaf">{pkg.name}</span>
        {caterer && <span className="block text-center text-xs text-muted-foreground">by {caterer}</span>}
        <span className="mt-4 block space-y-3">
          {courses.map(({ course, items }) => (
            <span key={course} className="block">
              <span className="block text-center text-[0.7rem] font-semibold tracking-wide text-brass">{course}</span>
              {items.slice(0, 2).map((item) => (
                <span key={item.id} className="mt-1 flex items-baseline gap-2 text-sm">
                  <span className="truncate">{item.name}</span>
                  <span className="min-w-4 flex-1 translate-y-[-3px] border-b-2 border-dotted border-ink/20" aria-hidden="true" />
                </span>
              ))}
            </span>
          ))}
        </span>
        <span className="mt-5 flex items-baseline justify-between border-t border-brass/30 pt-3">
          <span className="font-heading text-2xl text-leaf">{formatBDT(pkg.pricePerPerson)}</span>
          <span className="text-xs text-muted-foreground">per guest, from {pkg.minGuests}</span>
        </span>
      </Link>
    </HeroCard>
  );
}

async function LiveNumbers() {
  const stats = await getPublicStats().catch(() => null);
  if (!stats || stats.packages === 0) return null;
  return (
    <p className="mt-8 max-w-md text-sm text-muted-foreground">
      {pluralize(stats.packages, "package")} from {pluralize(stats.caterers, "caterer")} in Dhaka
      {stats.completedEvents > 0 && <>, {pluralize(stats.completedEvents, "event")} served so far</>}
      {stats.averageRating && <>, rated {stats.averageRating} out of 5 by customers</>}.
    </p>
  );
}

export function Hero() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-14 pb-24 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 xl:gap-20 lg:px-8 lg:pt-20 lg:pb-28">
        <HeroCopy>
          <HeroLine>
            <h1 className="max-w-xl text-[2.6rem] leading-[1.08] text-leaf sm:text-6xl">Catering for weddings, office lunches and every gathering between.</h1>
          </HeroLine>
          <HeroLine>
            <p className="mt-6 max-w-lg text-lg text-ink/75">
              Compare fixed-price packages from Dhaka&apos;s caterers with the full menu up front. Send your event details, get a confirmed booking, and pay only after the food is served.
            </p>
          </HeroLine>
          <HeroLine className="mt-9 flex flex-wrap gap-3">
            <Link href="/packages" className={cn(buttonVariants(), "h-12 px-6 text-base")}>
              Explore Catering Services
            </Link>
            <Link href="/contact?topic=partner" className={cn(buttonVariants({ variant: "outline" }), "h-12 bg-white px-6 text-base")}>
              Become a Catering Partner
            </Link>
          </HeroLine>
          <HeroLine>
            <Suspense fallback={<p className="mt-8 h-5" />}>
              <LiveNumbers />
            </Suspense>
          </HeroLine>
        </HeroCopy>

        <div className="relative mx-auto w-full max-w-xl lg:mr-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-mist sm:aspect-[5/5]">
            <RemoteImage
              src={PHOTOS.buffet}
              alt="A catering buffet with chafing dishes of spring rolls, vegetables and fried snacks, set with white flowers"
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
          <Suspense fallback={null}>
            <MenuCard />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
