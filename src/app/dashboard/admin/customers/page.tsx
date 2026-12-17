import type { Metadata } from "next";
import { UsersBoard } from "@/components/admin/UsersBoard";

export const metadata: Metadata = { title: "Customers" };
export const instant = false;

export default function AdminCustomersPage() {
  return <UsersBoard mode="customers" />;
}
