import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PasswordForm } from "@/components/profile/PasswordForm";
import { PersonalForm } from "@/components/profile/PersonalForm";
import { hasPasswordLogin, requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };
export const instant = false;

export default async function AdminProfilePage() {
  const { user } = await requireRole("admin", "/dashboard/admin/profile");
  const hasPassword = await hasPasswordLogin();
  return (
    <div className="max-w-3xl">
      <PageHeader title="Profile" description="Your name, photo and phone number, shown in the dashboard and on admin actions." />
      <PersonalForm
        account={{ name: user.name, email: user.email, phone: user.phone, image: user.image, role: user.role ?? "admin", createdAt: String(user.createdAt) }}
      />
      <section aria-labelledby="password-heading" className="mt-10">
        <h2 id="password-heading" className="mb-3 text-xl text-leaf">
          Password
        </h2>
        <PasswordForm hasPassword={hasPassword} />
      </section>
    </div>
  );
}
