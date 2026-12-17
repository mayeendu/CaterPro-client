import Link from "next/link";
import { Check } from "lucide-react";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { buttonVariants } from "@/components/ui/button";
import { PHOTOS } from "@/config/site";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

export function PartnerCta() {
  return (
    <section aria-labelledby="partner-heading" className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <Reveal className="grid overflow-hidden rounded-[1.75rem] border bg-white md:grid-cols-[1.2fr_1fr]">
        <div className="p-8 sm:p-12">
          <h2 id="partner-heading" className="text-3xl text-leaf sm:text-4xl">
            Cook for events? Bring your menus to CaterPro.
          </h2>
          <p className="mt-4 max-w-lg text-lg text-ink/70">
            List your packages with your own prices, accept the bookings that suit your kitchen, and get paid online once each event is done.
          </p>
          <ul className="mt-6 space-y-2 text-ink/80">
            <li className="flex gap-2.5">
              <Check className="mt-1 size-4 shrink-0 text-brass" aria-hidden="true" />
              Set your own price per guest and minimum guests
            </li>
            <li className="flex gap-2.5">
              <Check className="mt-1 size-4 shrink-0 text-brass" aria-hidden="true" />
              Accept only the bookings that suit your kitchen
            </li>
            <li className="flex gap-2.5">
              <Check className="mt-1 size-4 shrink-0 text-brass" aria-hidden="true" />
              Track requests, events and revenue in one dashboard
            </li>
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact?topic=partner" className={cn(buttonVariants(), "h-11 px-5 text-base")}>
              Become a Catering Partner
            </Link>
            <Link href="/about" className={cn(buttonVariants({ variant: "ghost" }), "h-11 px-4 text-base text-leaf")}>
              How CaterPro works for caterers
            </Link>
          </div>
        </div>
        <div className="relative min-h-64">
          <RemoteImage src={PHOTOS.kitchen} alt="Two cooks smiling over pots in a bright kitchen" fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
        </div>
      </Reveal>
    </section>
  );
}
