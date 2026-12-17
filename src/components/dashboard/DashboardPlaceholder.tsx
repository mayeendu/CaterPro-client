import { getSession } from "@/lib/session";
import { Logo } from "@/components/shared/Logo";
import { SignOutButton } from "./SignOutButton";
import { ApiCheck } from "./ApiCheck";

const titles = { customer: "Customer dashboard", manager: "Catering manager dashboard", admin: "Admin dashboard" };

export async function DashboardPlaceholder({ role }: { role: keyof typeof titles }) {
  const session = await getSession();
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-10">
      <div className="flex items-center justify-between gap-4">
        <Logo />
        <SignOutButton />
      </div>
      <div>
        <h1 className="text-3xl text-leaf">{titles[role]}</h1>
        <p className="mt-2 text-muted-foreground">
          Signed in as {session?.user.name} ({session?.user.email}). The full dashboard arrives in Phase 2.
        </p>
      </div>
      <ApiCheck />
    </main>
  );
}
