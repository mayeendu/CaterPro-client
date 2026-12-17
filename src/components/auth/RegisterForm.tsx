"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signUp } from "@/lib/auth-client";
import { registerSchema, type RegisterInput } from "@/lib/validation";
import { FormField } from "./FormField";
import { GoogleButton } from "./GoogleButton";

const errorMessages: Record<string, string> = {
  USER_ALREADY_EXISTS: "An account with this email already exists. Log in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Log in instead.",
};

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.image || undefined,
      phone: values.phone || undefined,
    });
    if (error) {
      toast.error((error.code && errorMessages[error.code]) || error.message || "Couldn't create your account. Try again.");
      return;
    }
    toast.success("Account created. Welcome to CaterPro!");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl text-leaf">Create your account</h1>
      <p className="mt-2 text-muted-foreground">Book caterers for your next event and follow every booking in one place.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <FormField id="name" label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <FormField id="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="phone"
            label="Phone (optional)"
            type="tel"
            autoComplete="tel"
            placeholder="+880 1XXX-XXXXXX"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <FormField
            id="image"
            label="Photo URL (optional)"
            type="url"
            placeholder="https://"
            error={errors.image?.message}
            {...register("image")}
          />
        </div>
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
          error={errors.password?.message}
          {...register("password")}
        />
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" className="h-10 w-full text-[0.95rem]" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Creating account" : "Create account"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton enabled={googleEnabled} callbackURL="/dashboard" label="Sign up with Google" />

      <p className="mt-8 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-leaf underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
