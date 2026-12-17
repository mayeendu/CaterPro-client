import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PackageCatalog } from "@/components/catalog/public/PackageCatalog";

export const metadata: Metadata = { title: "Explore packages" };
export const instant = false;

export default function CustomerPackagesPage({ searchParams }: PageProps<"/dashboard/customer/packages">) {
  return (
    <>
      <PageHeader title="Explore packages" description="Open a package to see its full menu, then send a booking request for your event." />
      <PackageCatalog searchParams={searchParams} basePath="/dashboard/customer/packages" />
    </>
  );
}
