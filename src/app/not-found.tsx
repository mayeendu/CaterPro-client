import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col px-6 py-8 sm:px-12">
      <Logo />
      <main className="flex flex-1 items-center justify-center py-16">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto max-w-sm rounded-sm bg-[#fbf8ef] px-7 py-6 shadow-[0_18px_40px_-22px_rgba(10,30,20,0.45)] ring-1 ring-brass/40">
            <p className="flex items-baseline gap-2 text-left">
              <span className="font-heading text-lg whitespace-nowrap text-leaf">Page not found</span>
              <span aria-hidden="true" className="flex-1 translate-y-[-3px] border-b-2 border-dotted border-ink/25" />
              <span className="font-heading text-lg text-brass">404</span>
            </p>
          </div>
          <h1 className="mt-10 text-3xl text-leaf sm:text-4xl">This page isn&apos;t on the menu</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            The link may be old, or the page may have moved. Head back to the homepage or browse catering packages.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className={cn(buttonVariants(), "h-10 px-4")}>
              Back to homepage
            </Link>
            <Link href="/packages" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
              Browse catering services
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
