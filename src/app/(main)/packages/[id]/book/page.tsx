import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { BookingForm } from "@/components/bookings/BookingForm";
import { buttonVariants } from "@/components/ui/button";
import { ApiRequestError, publicApi } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { dashboardPathFor } from "@/types/roles";
import type { ApiResponse, PackageDetail } from "@/types/catalog";

export const metadata: Metadata = { title: "Book a package" };
// Depends on who is signed in, so it waits for the session.
export const instant = false;

function FormSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="h-[34rem] rounded-xl bg-mist" />
      <div className="h-96 rounded-xl bg-mist" />
    </div>
  );
}

async function BookingGate({ params }: { params: PageProps<"/packages/[id]/book">["params"] }) {
  const { id } = await params;
  const session = await requireUser(`/packages/${id}/book`);

  if (session.user.role !== "customer") {
    return (
      <div className="mx-auto max-w-lg rounded-xl border bg-white p-8 text-center">
        <ShieldAlert className="mx-auto size-9 text-brass" aria-hidden="true" />
        <h2 className="mt-4 text-2xl text-leaf">Bookings are for customer accounts</h2>
        <p className="mt-2 text-muted-foreground">
          You&apos;re signed in as a {session.user.role}. Use a customer account to book a package.
        </p>
        <Link href={dashboardPathFor(session.user.role)} className={buttonVariants({ className: "mt-6 h-10 px-4" })}>
          Go to your dashboard
        </Link>
      </div>
    );
  }

  let pkg: PackageDetail;
  try {
    pkg = (await publicApi<ApiResponse<PackageDetail>>(`/api/packages/${encodeURIComponent(id)}`)).data;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) notFound();
    throw error;
  }

  return (
    <BookingForm
      pkg={{
        _id: pkg._id,
        name: pkg.name,
        image: pkg.images[0],
        pricePerPerson: pkg.pricePerPerson,
        minGuests: pkg.minGuests,
        categoryName: pkg.category?.name,
        caterer: pkg.business?.businessName || pkg.manager?.name || "CaterPro caterer",
      }}
    />
  );
}

export default function BookPackagePage({ params }: PageProps<"/packages/[id]/book">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Suspense fallback={<span className="mb-6 block h-9" />}>
        <BackToPackage params={params} />
      </Suspense>
      <h1 className="text-4xl text-leaf">Book this package</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted-foreground">
        Tell the caterer about your event. You&apos;ll see the total before sending, and you only pay after the event is served.
      </p>
      <Suspense fallback={<FormSkeleton />}>
        <BookingGate params={params} />
      </Suspense>
    </div>
  );
}

async function BackToPackage({ params }: { params: PageProps<"/packages/[id]/book">["params"] }) {
  const { id } = await params;
  return (
    <Link href={`/packages/${id}`} className={buttonVariants({ variant: "ghost", className: "mb-6 -ml-2.5 h-9 text-leaf" })}>
      <ArrowLeft /> Back to the package
    </Link>
  );
}
