import type { Metadata } from "next";
import { BookingsBoard } from "@/components/bookings/BookingsBoard";

export const metadata: Metadata = { title: "All bookings" };
export const instant = false;

// ?manager=<id> and ?search=<name> come from the user details dialog.
export default async function AdminBookingsPage({ searchParams }: PageProps<"/dashboard/admin/bookings">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 100) : "");
  const manager = one(sp.manager);
  return <BookingsBoard mode="admin" initialManager={/^[a-f0-9]{24}$/i.test(manager) ? manager : ""} initialSearch={one(sp.search)} />;
}
