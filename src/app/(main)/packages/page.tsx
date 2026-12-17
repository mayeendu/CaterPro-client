import type { Metadata } from "next";
import { PackageCatalog } from "@/components/catalog/public/PackageCatalog";

export const metadata: Metadata = {
  title: "Catering packages",
  description: "Browse catering packages by category and price. Every package shows its full menu and fixed price per guest.",
};

export default function PackagesPage({ searchParams }: PageProps<"/packages">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-4xl text-leaf sm:text-5xl">Catering packages</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Fixed prices per guest and the full menu up front. Pick a package, then book it for your date.
        </p>
      </header>
      <PackageCatalog searchParams={searchParams} basePath="/packages" />
    </div>
  );
}
