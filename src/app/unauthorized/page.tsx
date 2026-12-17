import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "No access" };

export default function UnauthorizedPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <ShieldX className="mx-auto size-12 text-destructive" aria-hidden="true" />
        <h1 className="mt-6 text-3xl text-leaf">You don&apos;t have access to this page</h1>
        <p className="mt-3 text-muted-foreground">
          This area belongs to a different account type. Go to your own dashboard, or head back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className={cn(buttonVariants(), "h-10 px-4")}>
            Go to my dashboard
          </Link>
          <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
