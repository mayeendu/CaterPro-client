import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { BackLink } from "@/components/catalog/manage/EditPackage";
import { PackageForm } from "@/components/catalog/manage/PackageForm";

export const metadata: Metadata = { title: "New package" };
export const instant = false;

export default function NewPackagePage() {
  return (
    <>
      <BackLink href="/dashboard/manager/packages">Back to packages</BackLink>
      <PageHeader title="New package" description="Set the price per guest and build the full menu. Customers see exactly this before they book." />
      <PackageForm backHref="/dashboard/manager/packages" />
    </>
  );
}
