import type { Metadata } from "next";
import { UsersBoard } from "@/components/admin/UsersBoard";

export const metadata: Metadata = { title: "Catering managers" };
export const instant = false;

export default function AdminManagersPage() {
  return <UsersBoard mode="managers" />;
}
