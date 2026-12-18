"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validation";

const EMPTY: ChangePasswordInput = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Changes the email-and-password login. Other devices are signed out; this one stays signed in.
// Accounts that only sign in with Google have no password, so they get an explanation instead.
export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });

  if (!hasPassword) {
    return (
      <div className="flex gap-3 rounded-xl border bg-white p-5 text-sm sm:p-6">
        <KeyRound className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
        <p className="text-ink/85">
          You sign in with Google, so there&apos;s no CaterPro password to change. Manage your password in your Google account.
        </p>
      </div>
    );
  }

  const onSubmit = async (values: ChangePasswordInput) => {
    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      revokeOtherSessions: true,
    });
    if (error) {
      if (error.code === "INVALID_PASSWORD") {
        setError("currentPassword", { message: "That isn't your current password" }, { shouldFocus: true });
        return;
      }
      toast.error(error.message ?? "Couldn't change your password");
      return;
    }
    toast.success("Password changed. Other devices have been signed out.");
    reset(EMPTY);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-xl border bg-white p-5 sm:p-6">
      <FormField
        id="current-password"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <FormField
          id="confirm-new-password"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <Button type="submit" className="h-10 px-5" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="animate-spin" />}
        {isSubmitting ? "Changing password" : "Change password"}
      </Button>
    </form>
  );
}
