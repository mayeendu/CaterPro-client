import type { Metadata } from "next";
import { EditPackage } from "@/components/catalog/manage/EditPackage";

export const metadata: Metadata = { title: "Edit package" };
export const instant = false;

export default function EditManagerPackagePage() {
  return <EditPackage backHref="/dashboard/manager/packages" />;
}
