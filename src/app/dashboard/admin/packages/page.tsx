import type { Metadata } from "next";
import { PackagesManager } from "@/components/catalog/manage/PackagesManager";

export const metadata: Metadata = { title: "Packages" };
export const instant = false;

export default function AdminPackagesPage() {
  return <PackagesManager mode="admin" />;
}
