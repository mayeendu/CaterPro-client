import type { Metadata } from "next";
import { Logo } from "@/components/shared/Logo";
import { NotFoundMessage } from "@/components/shared/NotFoundMessage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col px-6 py-8 sm:px-12">
      <Logo />
      <main className="flex flex-1 items-center justify-center py-16">
        <NotFoundMessage />
      </main>
    </div>
  );
}
