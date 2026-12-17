import type { Metadata } from "next";
import { PackagesManager } from "@/components/catalog/manage/PackagesManager";

export const metadata: Metadata = { title: "My packages" };
export const instant = false;

export default function ManagerPackagesPage() {
  return <PackagesManager mode="manager" />;
}
