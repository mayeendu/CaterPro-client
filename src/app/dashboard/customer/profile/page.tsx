import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PersonalForm } from "@/components/profile/PersonalForm";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };
export const instant = false;

export default async function CustomerProfilePage() {
  const { user } = await requireRole("customer", "/dashboard/customer/profile");
  return (
    <div className="max-w-3xl">
      <PageHeader title="Profile" description="Your name, photo and phone number. Caterers see these on your bookings." />
      <PersonalForm
        account={{ name: user.name, email: user.email, phone: user.phone, image: user.image, role: user.role ?? "customer", createdAt: String(user.createdAt) }}
      />
    </div>
  );
}
