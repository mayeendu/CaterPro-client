import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/shared/Logo";
import { MenuCard } from "@/components/auth/MenuCard";
import { dashboardPathFor } from "@/types/roles";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  // Signed-in users have no reason to see login or register.
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect(dashboardPathFor(session.user.role));

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-leaf px-12 py-10 text-[#f6f8f3] lg:flex">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-28 size-[34rem] text-leaf-deep"
          viewBox="0 0 200 200"
        >
          <path
            fill="currentColor"
            d="M100 6c30 40 64 58 94 94-30 36-64 54-94 94-30-40-64-58-94-94 30-36 64-54 94-94Z"
          />
          <path stroke="#2c6650" strokeWidth="1.5" fill="none" d="M100 10v180M100 50l40 30M100 50 60 80M100 90l55 30M100 90l-55 30M100 130l40 25M100 130l-40 25" />
        </svg>
        <Logo tone="light" />
        <div className="relative flex flex-1 items-center py-12">
          <MenuCard />
        </div>
        <p className="relative max-w-sm text-sm text-[#cfdcd3]">
          Weddings, office lunches, birthdays and family gatherings, booked with caterers who are verified by CaterPro.
        </p>
      </aside>
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Logo className="lg:hidden" />
        <div className="flex flex-1 items-center">
          <div className="w-full max-w-md py-10">{children}</div>
        </div>
      </main>
    </div>
  );
}
