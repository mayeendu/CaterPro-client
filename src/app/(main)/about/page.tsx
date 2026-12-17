import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChefHat, HandPlatter, ShieldCheck, Users } from "lucide-react";
import { MotionRoot, Reveal, RevealItem, RevealList } from "@/components/home/Reveal";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { buttonVariants } from "@/components/ui/button";
import { PHOTOS } from "@/config/site";
import { getPublicStats } from "@/lib/home-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About us",
  description: "Why CaterPro exists, how it works for customers and caterers, and what we hold ourselves to.",
};

const VALUES = [
  { icon: HandPlatter, title: "The menu comes first", text: "Every package shows its dishes, price per guest and minimum guests before anyone asks for a quote." },
  { icon: ShieldCheck, title: "Pay for food that was served", text: "Customers pay after the event is completed, and only through a verified Stripe payment." },
  { icon: ChefHat, title: "Caterers stay in charge", text: "Caterers set their own prices, choose the bookings they can serve well, and keep their own customers." },
  { icon: Users, title: "Real people, real reviews", text: "Only customers whose events are done and paid can leave a review, so ratings reflect actual meals." },
];

async function Numbers() {
  const s = await getPublicStats().catch(() => null);
  if (!s) return null;
  const rows = [
    { label: "packages to choose from", value: s.packages },
    { label: "catering partners", value: s.caterers },
    { label: "event categories", value: s.categories },
    { label: "events served", value: s.completedEvents },
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-brass/30 pt-8 sm:grid-cols-4">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col">
          <dt className="text-sm text-ink/65">{r.label}</dt>
          <dd className="order-first font-heading text-3xl text-leaf">{r.value.toLocaleString("en-IN")}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AboutPage() {
  return (
    <MotionRoot>
      <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:px-8 lg:py-20">
        <Reveal>
          <h1 className="text-4xl leading-tight text-leaf sm:text-5xl">We started CaterPro after one too many “we&apos;ll call you back with a price.”</h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg text-ink/75">
            <p>
              Booking food for a wedding, an office event or a family gathering in Dhaka usually means calling caterer after caterer, comparing menus written on paper, and hoping the final bill matches the quote.
            </p>
            <p>
              CaterPro puts those menus in one place, with fixed prices per guest. You pick a package, tell the caterer about your event, and pay once it&apos;s done.
            </p>
          </div>
        </Reveal>
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem]" delay={0.1}>
          <RemoteImage
            src={PHOTOS.eventTable}
            alt="A long event table set with glasses, white plates and bright flowers"
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8" aria-label="CaterPro in numbers">
        <Suspense fallback={<div className="h-24 border-t border-brass/30" />}>
          <Numbers />
        </Suspense>
      </section>

      <section aria-labelledby="who-heading" className="border-y bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <h2 id="who-heading" className="text-3xl text-leaf sm:text-4xl">
              Built for both sides of the table
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <Reveal>
              <h3 className="text-2xl text-leaf">If you&apos;re hosting</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-ink/80">
                <li>Browse packages by occasion, price and guest count.</li>
                <li>See every dish and the total for your guests before you book.</li>
                <li>Follow your booking from request to completed, with notifications.</li>
                <li>Pay online after the event, and keep every receipt in your dashboard.</li>
                <li>Not sure where to start? Ask CaterPro Assistant for suggestions within your budget.</li>
              </ul>
              <Link href="/packages" className={cn(buttonVariants(), "mt-6 h-11 px-5")}>
                Explore Catering Services
              </Link>
            </Reveal>
            <Reveal delay={0.1}>
              <h3 className="text-2xl text-leaf">If you&apos;re a caterer</h3>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-ink/80">
                <li>Publish packages with your menus, photos and price per guest.</li>
                <li>Accept or decline requests, then update each event as you prepare.</li>
                <li>See revenue, popular packages and upcoming events at a glance.</li>
                <li>Get paid through Stripe once you mark the event completed.</li>
              </ul>
              <Link href="/contact?topic=partner" className={cn(buttonVariants({ variant: "outline" }), "mt-6 h-11 px-5")}>
                Become a Catering Partner
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="values-heading" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <h2 id="values-heading" className="text-3xl text-leaf sm:text-4xl">
              What we hold ourselves to
            </h2>
            <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[1.5rem] lg:block">
              <RemoteImage src={PHOTOS.outdoorMeal} alt="Guests sharing grilled skewers, salads and avocado at an outdoor table" fill sizes="440px" className="object-cover" />
            </div>
          </Reveal>
          <RevealList className="grid gap-8 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <RevealItem key={title}>
                <Icon className="size-6 text-brass" aria-hidden="true" />
                <h3 className="mt-3 font-sans text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-ink/70">{text}</p>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </section>
    </MotionRoot>
  );
}
