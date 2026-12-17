"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { Field, describedBy } from "@/components/shared/Field";
import { ImageField } from "@/components/shared/ImageField";
import { QueryError } from "@/components/shared/QueryError";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { businessSchema, type BusinessValues } from "@/lib/profile-validation";
import type { BusinessProfile } from "@/types/admin";
import type { ApiResponse } from "@/types/catalog";

const EMPTY: BusinessValues = { businessName: "", description: "", phone: "", address: "", image: "" };

// The caterer details customers see on packages and bookings.
export function BusinessForm() {
  const profile = useQuery({
    queryKey: ["manager-profile"],
    queryFn: () => api<ApiResponse<BusinessProfile | null>>("/api/manager-profile/me").then((r) => r.data),
  });
  if (profile.isPending) return <Skeleton className="h-[30rem] rounded-xl" />;
  if (profile.isError) return <QueryError error={profile.error} retry={() => profile.refetch()} />;
  return <BusinessFormFields saved={profile.data} />;
}

const toValues = (p: BusinessProfile | null): BusinessValues =>
  p ? { businessName: p.businessName, description: p.description ?? "", phone: p.phone, address: p.address, image: p.image ?? "" } : EMPTY;

// Mounted once the saved profile has loaded, so it starts from the saved values.
function BusinessFormFields({ saved }: { saved: BusinessProfile | null }) {
  const queryClient = useQueryClient();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<BusinessValues>({ resolver: zodResolver(businessSchema), defaultValues: toValues(saved) });

  const save = useMutation({
    mutationFn: (values: BusinessValues) =>
      api<ApiResponse<BusinessProfile>>("/api/manager-profile/me", { method: "PUT", body: JSON.stringify(values) }),
    onSuccess: (res) => {
      toast.success("Business details saved");
      reset(toValues(res.data));
      queryClient.setQueryData(["manager-profile"], res.data);
      queryClient.invalidateQueries({ queryKey: ["packages"] });
    },
    onError: (e) => toast.error(errorMessage(e, "Couldn't save the business details")),
  });

  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="space-y-5 rounded-xl border bg-white p-5 sm:p-6">
      {!saved && (
        <p role="status" className="rounded-lg bg-brass/10 p-3 text-sm text-ink">
          Add your business details so customers know who will cater their event.
        </p>
      )}
      <FormField id="business-name" label="Business name" autoComplete="organization" error={errors.businessName?.message} {...register("businessName")} />
      <Field id="business-description" label="About your business (optional)" error={errors.description?.message} hint="Your cuisine, experience and the events you cater.">
        <Textarea
          id="business-description"
          rows={4}
          className="bg-white"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describedBy("business-description", errors.description?.message, "hint")}
          {...register("description")}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="business-phone" label="Contact number" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
        <FormField id="business-address" label="Business address" autoComplete="street-address" error={errors.address?.message} {...register("address")} />
      </div>
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <Field id="business-image" label="Business image or logo (optional)" error={errors.image?.message}>
            <ImageField
              id="business-image"
              value={field.value}
              onChange={field.onChange}
              onRemove={field.value ? () => field.onChange("") : undefined}
              invalid={Boolean(errors.image)}
              describedBy={describedBy("business-image", errors.image?.message)}
            />
          </Field>
        )}
      />
      <Button type="submit" className="h-10 px-5" disabled={save.isPending || (!isDirty && Boolean(saved))}>
        {save.isPending ? "Saving…" : saved ? "Save changes" : "Save business details"}
      </Button>
    </form>
  );
}
