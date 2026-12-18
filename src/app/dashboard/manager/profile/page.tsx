import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { BusinessForm } from "@/components/profile/BusinessForm";
import { PasswordForm } from "@/components/profile/PasswordForm";
import { PersonalForm } from "@/components/profile/PersonalForm";
import { hasPasswordLogin, requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Business profile" };
export const instant = false;

export default async function ManagerProfilePage() {
  const { user } = await requireRole("manager", "/dashboard/manager/profile");
  const hasPassword = await hasPasswordLogin();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Business profile" description="Customers see your business details on your packages and their bookings." />
      <section aria-labelledby="business-heading" className="mb-10">
        <h2 id="business-heading" className="mb-3 text-xl text-leaf">
          Business details
        </h2>
        <BusinessForm />
      </section>
      <section aria-labelledby="personal-heading">
        <h2 id="personal-heading" className="mb-3 text-xl text-leaf">
          Your account
        </h2>
        <PersonalForm
          account={{ name: user.name, email: user.email, phone: user.phone, image: user.image, role: user.role ?? "manager", createdAt: String(user.createdAt) }}
        />
      </section>
      <section aria-labelledby="password-heading" className="mt-10">
        <h2 id="password-heading" className="mb-3 text-xl text-leaf">
          Password
        </h2>
        <PasswordForm hasPassword={hasPassword} />
      </section>
    </div>
  );
}
