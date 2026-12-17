import Link from "next/link";
import { Suspense } from "react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Stars } from "@/components/reviews/Stars";
import { getTestimonials } from "@/lib/home-data";
import { RevealItem, RevealList } from "./Reveal";
import { SectionHeading } from "./Section";

// Real reviews from customers whose events are done and paid. The section is left out until there are some.
async function Quotes() {
  const reviews = await getTestimonials().catch(() => []);
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="reviews-heading" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeading id="reviews-heading" title="From people who've hosted with us" description="Written by customers after their events." />
      <RevealList className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r) => (
          <RevealItem key={r._id} className="h-full">
            <figure className="flex h-full flex-col rounded-xl border bg-white p-6">
              <Stars value={r.rating} />
              <blockquote className="mt-4 flex-1 text-ink/85">
                <p className="line-clamp-6">“{r.comment}”</p>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-4">
                <UserAvatar name={r.customer.name} image={r.customer.image} />
                <span className="min-w-0 text-sm">
                  <span className="block font-semibold text-ink">{r.customer.name}</span>
                  <span className="block truncate text-muted-foreground">
                    {r.eventType},{" "}
                    <Link href={`/packages/${r.packageId}`} className="text-leaf hover:underline">
                      {r.packageName}
                    </Link>
                  </span>
                </span>
              </figcaption>
            </figure>
          </RevealItem>
        ))}
      </RevealList>
    </section>
  );
}

export function Testimonials() {
  return (
    <Suspense fallback={null}>
      <Quotes />
    </Suspense>
  );
}
