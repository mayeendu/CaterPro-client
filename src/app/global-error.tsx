"use client";

import { useEffect } from "react";
import "./globals.css";

// Replaces the root layout if it fails, so it brings its own <html> and <body>.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-background px-6 font-sans text-foreground">
        <div className="max-w-md text-center">
          <h1 className="text-3xl text-leaf">CaterPro couldn&apos;t load</h1>
          <p className="mt-3 text-muted-foreground">Something went wrong while opening the site. Try again in a moment.</p>
          <div className="mt-8 flex justify-center gap-3">
            <button onClick={retry} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
              Try again
            </button>
            {/* A full reload is intended here: the root layout itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium">
              Back to homepage
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
