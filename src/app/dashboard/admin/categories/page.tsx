import type { Metadata } from "next";
import { CategoryManager } from "@/components/catalog/admin/CategoryManager";

export const metadata: Metadata = { title: "Categories" };
export const instant = false;

export default function AdminCategoriesPage() {
  return <CategoryManager />;
}
