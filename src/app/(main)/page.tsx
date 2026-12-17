import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Temporary home page. The full landing page is built in Phase 8.
export default function HomePage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <h1 className="max-w-3xl text-4xl text-leaf sm:text-5xl">Catering for weddings, office lunches and every gathering between.</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Compare fixed-price packages from verified caterers, book your date, and pay once the food is served.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/packages" className={cn(buttonVariants(), "h-11 px-5 text-base")}>
          Explore Catering Services
        </Link>
        <Link href="/contact?topic=partner" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-5 text-base")}>
          Become a Catering Partner
        </Link>
      </div>
    </section>
  );
}
