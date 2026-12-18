"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";
import { loginSchema, type LoginInput } from "@/lib/validation";
import { safeRedirect } from "@/lib/safe-redirect";
import { FormField } from "./FormField";
import { GoogleButton } from "./GoogleButton";

const errorMessages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check them and try again.",
};

// Codes BetterAuth adds as ?error= when a Google sign-in fails after leaving the site.
const googleErrors: Record<string, string> = {
  account_not_linked:
    "This email already has a CaterPro account with a password. Log in with your email and password below.",
  access_denied: "Google sign-in was cancelled. Try again, or log in with your email and password.",
};
const googleFallback = "Google sign-in didn't finish. Try again, or log in with your email and password.";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect") ?? undefined);
  const googleError = searchParams.get("error");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    const { error } = await signIn.email({ email: values.email, password: values.password });
    if (error) {
      toast.error((error.code && errorMessages[error.code]) || error.message || "Couldn't log in. Try again.");
      return;
    }
    toast.success("Logged in");
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl text-leaf">Log in to CaterPro</h1>
      <p className="mt-2 text-muted-foreground">Pick up your bookings where you left them.</p>

      {googleError && (
        <p role="alert" className="mt-6 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {googleErrors[googleError] ?? googleFallback}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <FormField id="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" className="h-10 w-full text-[0.95rem]" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Logging in" : "Log in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton enabled={googleEnabled} callbackURL={redirectTo} label="Log in with Google" />

      <p className="mt-8 text-sm text-muted-foreground">
        New to CaterPro?{" "}
        <Link href="/register" className="font-medium text-leaf underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
