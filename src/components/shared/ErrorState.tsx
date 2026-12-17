"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErrorState({ retry, title = "Something went wrong on our side" }: { retry: () => void; title?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <TriangleAlert className="mx-auto size-11 text-brass" aria-hidden="true" />
        <h1 className="mt-6 text-3xl text-leaf">{title}</h1>
        <p className="mt-3 text-muted-foreground">
          This page couldn&apos;t load. Try again, and if it keeps happening, go back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={retry} className="h-10 px-4">
            <RotateCcw /> Try again
          </Button>
          <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
            Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
