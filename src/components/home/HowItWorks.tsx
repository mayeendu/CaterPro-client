import { CalendarCheck, ClipboardList, PartyPopper, Search } from "lucide-react";
import { RevealItem, RevealList } from "./Reveal";
import { SectionHeading } from "./Section";

const STEPS = [
  { icon: Search, title: "Explore packages", text: "Filter by occasion and price. Every package lists its full menu, price per guest and minimum guests." },
  { icon: ClipboardList, title: "Send your event details", text: "Pick a date, the venue and your guest count. CaterPro works out the total from the package price." },
  { icon: CalendarCheck, title: "Get it confirmed", text: "The caterer accepts your request and you can follow preparation step by step. Nothing to pay yet." },
  { icon: PartyPopper, title: "Enjoy, then pay", text: "Once the event is done, pay the confirmed amount online with Stripe and leave a review." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-y bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading id="how-heading" title="How CaterPro works" description="Four steps from browsing to a well-fed room." />
        <RevealList as="ol" className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <span className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-brass/40 lg:block" aria-hidden="true" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <RevealItem key={title} className="relative">
              <span className="relative z-10 flex size-12 items-center justify-center rounded-full border border-brass/50 bg-rice text-leaf">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl text-leaf">
                <span className="mr-2 font-sans text-sm font-semibold text-brass">{i + 1}.</span>
                {title}
              </h3>
              <p className="mt-2 text-ink/70">{text}</p>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </section>
  );
}
