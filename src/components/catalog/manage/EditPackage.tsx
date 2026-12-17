"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { QueryError } from "@/components/shared/QueryError";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import type { ApiResponse, PackageDetail } from "@/types/catalog";
import { PackageForm, packageToFormValues } from "./PackageForm";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "ghost", className: "mb-4 -ml-2.5 h-9 text-leaf" })}>
      <ArrowLeft /> {children}
    </Link>
  );
}

// Loads a package (the API checks the user may edit it) and shows the form filled in.
export function EditPackage({ backHref }: { backHref: string }) {
  const { id } = useParams<{ id: string }>();
  const pkg = useQuery({
    queryKey: ["packages", "detail", id],
    queryFn: () => api<ApiResponse<PackageDetail>>(`/api/packages/${id}`).then((r) => r.data),
    // Always edit the latest saved version.
    staleTime: 0,
  });

  return (
    <>
      <BackLink href={backHref}>Back to packages</BackLink>
      <PageHeader title={pkg.data ? `Edit ${pkg.data.name}` : "Edit package"} description="Changes apply to new bookings. Existing bookings keep the details they were made with." />
      {pkg.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : pkg.isError ? (
        <QueryError error={pkg.error} retry={() => pkg.refetch()} />
      ) : (
        <PackageForm key={pkg.data.updatedAt} packageId={id} initialValues={packageToFormValues(pkg.data)} backHref={backHref} />
      )}
    </>
  );
}
