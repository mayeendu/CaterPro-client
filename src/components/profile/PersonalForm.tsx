"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Field, describedBy } from "@/components/shared/Field";
import { ImageField } from "@/components/shared/ImageField";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { personalSchema, type PersonalValues } from "@/lib/profile-validation";

type Account = { name: string; email: string; phone?: string | null; image?: string | null; role: string; createdAt: string };

// Name, photo and phone, saved through BetterAuth so the session updates everywhere. Email and role are read-only.
export function PersonalForm({ account }: { account: Account }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PersonalValues>({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: account.name, phone: account.phone ?? "", image: account.image ?? "" },
  });

  const [name, image] = useWatch({ control, name: ["name", "image"] });

  const onSubmit = async (values: PersonalValues) => {
    setSaving(true);
    const { error } = await authClient.updateUser({ name: values.name, phone: values.phone, image: values.image || null });
    setSaving(false);
    if (error) {
      toast.error(error.message ?? "Couldn't save your profile");
      return;
    }
    toast.success("Profile saved");
    reset(values);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-xl border bg-white p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <UserAvatar name={name} image={image || null} className="size-14 text-lg" />
        <div className="text-sm">
          <p className="font-medium text-ink">{account.email}</p>
          <p className="text-muted-foreground">
            Member since {new Date(account.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}. Your email can&apos;t be changed here.
          </p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="profile-name" label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <FormField
          id="profile-phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          placeholder="+880 1XXX-XXXXXX"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <Field id="profile-image" label="Profile photo (optional)" error={errors.image?.message} hint="Upload a photo or paste an image link.">
            <ImageField
              id="profile-image"
              value={field.value}
              onChange={field.onChange}
              onRemove={field.value ? () => field.onChange("") : undefined}
              invalid={Boolean(errors.image)}
              describedBy={describedBy("profile-image", errors.image?.message, "hint")}
            />
          </Field>
        )}
      />
      <Button type="submit" className="h-10 px-5" disabled={saving || !isDirty}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
