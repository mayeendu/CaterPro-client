import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Skeleton } from "@/components/ui/skeleton";
import { CONTACT } from "@/config/site";
import { CONTACT_TOPICS, type ContactTopic } from "@/lib/contact-validation";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a booking, or want to list your catering business on CaterPro? Send us a message.",
};

async function Form({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const { topic } = await searchParams;
  const initial = CONTACT_TOPICS.some((t) => t.value === topic) ? (topic as ContactTopic) : "general";
  return <ContactForm initialTopic={initial} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:px-8 lg:py-20">
      <div>
        <h1 className="text-4xl text-leaf sm:text-5xl">Talk to us</h1>
        <p className="mt-4 max-w-md text-lg text-ink/75">
          Questions about a booking, feedback on an event, or you&apos;d like to list your catering business. We read every message.
        </p>
        <ul className="mt-10 space-y-5 text-ink/85">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
            <span>{CONTACT.address}</span>
          </li>
          <li className="flex gap-3">
            <Phone className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
            <a href={CONTACT.phoneHref} className="text-leaf hover:underline">
              {CONTACT.phone}
            </a>
          </li>
          <li className="flex gap-3">
            <Mail className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
            <a href={`mailto:${CONTACT.email}`} className="text-leaf hover:underline">
              {CONTACT.email}
            </a>
          </li>
          <li className="flex gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
            <span>{CONTACT.hours}</span>
          </li>
        </ul>
        <div className="mt-10 rounded-xl bg-mist/60 p-5 text-sm text-ink/80">
          <p className="font-semibold text-ink">Want to cater on CaterPro?</p>
          <p className="mt-1">
            Choose &ldquo;Become a catering partner&rdquo;, tell us about your kitchen, and we&apos;ll set up your manager account after a short call.
          </p>
        </div>
      </div>
      <Suspense fallback={<Skeleton className="h-[30rem] rounded-xl" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
