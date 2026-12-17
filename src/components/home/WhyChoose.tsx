import { BadgeCheck, CreditCard, LayoutList, Receipt, SlidersHorizontal } from "lucide-react";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { PHOTOS } from "@/config/site";
import { Reveal, RevealItem, RevealList } from "./Reveal";

const BENEFITS = [
  { icon: BadgeCheck, title: "Verified catering partners", text: "Every caterer is approved by our team, and accounts that break the rules are removed." },
  { icon: SlidersHorizontal, title: "Flexible packages", text: "From 20-guest birthdays to 500-guest walimas, filter by occasion, price and minimum guests." },
  { icon: Receipt, title: "Transparent pricing", text: "One price per guest, shown before you book. The total is calculated for you, with no hidden extras." },
  { icon: LayoutList, title: "Easy booking management", text: "See every request, confirmation and preparation step in your dashboard, with notifications as things change." },
  { icon: CreditCard, title: "Secure online payments", text: "Pay with Stripe after your event. Each payment is verified and gets its own transaction ID." },
];

export function WhyChoose() {
  return (
    <section aria-labelledby="why-heading" className="bg-leaf-deep text-[#dfe8e2]">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] lg:aspect-[4/5]">
          <RemoteImage
            src={PHOTOS.sharedTable}
            alt="Friends sharing plates of roast potatoes, salads and grilled dishes around a wooden table"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </Reveal>
        <div>
          <Reveal>
            <h2 id="why-heading" className="text-3xl text-white sm:text-4xl">
              Why people plan with CaterPro
            </h2>
            <p className="mt-3 max-w-xl text-lg">Ordering food for a big day shouldn&apos;t mean ten phone calls and a vague quote.</p>
          </Reveal>
          <RevealList className="mt-8 divide-y divide-white/10">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <RevealItem key={title} className="flex gap-4 py-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
                <div>
                  <h3 className="font-sans text-base font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{text}</p>
                </div>
              </RevealItem>
            ))}
          </RevealList>
        </div>
      </div>
    </section>
  );
}
