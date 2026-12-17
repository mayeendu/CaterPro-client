"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CreditCard, Users } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/auth/FormField";
import { Field, describedBy } from "@/components/shared/Field";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { bookingFormSchema, type BookingFormValues } from "@/lib/booking-validation";
import { addDays, todayInDhaka } from "@/lib/dates";
import { formatBDT, pluralize } from "@/lib/format";
import type { ApiResponse } from "@/types/catalog";
import { EVENT_TYPES } from "@/types/bookings";
import { MAX_ONLINE_TOTAL } from "@/types/payments";

type PackageSummary = {
  _id: string;
  name: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  categoryName?: string;
  caterer: string;
};

export function BookingForm({ pkg }: { pkg: PackageSummary }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const today = todayInDhaka();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema(pkg.minGuests, pkg.pricePerPerson)),
    defaultValues: {
      eventType: undefined,
      eventDate: "",
      location: "",
      guestCount: pkg.minGuests,
      specialInstructions: "",
    },
  });
  const guests = useWatch({ control, name: "guestCount" });
  const maxGuests = Math.min(5000, Math.floor(MAX_ONLINE_TOTAL / pkg.pricePerPerson));
  const validGuests = Number.isInteger(guests) && guests >= pkg.minGuests && guests <= maxGuests;

  const submit = useMutation({
    mutationFn: (values: BookingFormValues) =>
      // Only the event details are sent. The server works out the total from the package price.
      api<ApiResponse<{ _id: string }>>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ packageId: pkg._id, ...values }),
      }),
    onSuccess: (res) => {
      toast.success("Booking request sent", { description: "The caterer will confirm or decline it. You'll get a notification." });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't send the booking request")),
  });

  const eventItems = EVENT_TYPES.map((t) => ({ value: t, label: t }));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <form onSubmit={handleSubmit((v) => submit.mutate(v))} noValidate className="space-y-5 rounded-xl border bg-white p-5 sm:p-7">
        <div>
          <h2 className="text-xl text-leaf">Your event</h2>
          <p className="mt-1 text-sm text-muted-foreground">The caterer checks these details before accepting.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Controller
            control={control}
            name="eventType"
            render={({ field }) => (
              <Field id="booking-event-type" label="Event type" error={errors.eventType?.message}>
                <Select items={eventItems} value={field.value ?? null} onValueChange={(v) => field.onChange(v ?? undefined)}>
                  <SelectTrigger
                    id="booking-event-type"
                    size="lg"
                    className="w-full bg-white"
                    aria-invalid={Boolean(errors.eventType)}
                    aria-describedby={describedBy("booking-event-type", errors.eventType?.message)}
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="Choose the occasion" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventItems.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <FormField
            id="booking-date"
            label="Event date"
            type="date"
            min={addDays(today, 1)}
            max={addDays(today, 365)}
            error={errors.eventDate?.message}
            {...register("eventDate")}
          />
        </div>

        <FormField
          id="booking-location"
          label="Event location"
          placeholder="Venue name, road, area, city"
          autoComplete="street-address"
          error={errors.location?.message}
          {...register("location")}
        />

        <FormField
          id="booking-guests"
          label="Number of guests"
          type="number"
          inputMode="numeric"
          min={pkg.minGuests}
          max={maxGuests}
          step={1}
          error={errors.guestCount?.message}
          hint={`At least ${pkg.minGuests} for this package.`}
          {...register("guestCount", { valueAsNumber: true })}
        />

        <Field
          id="booking-notes"
          label="Special instructions (optional)"
          error={errors.specialInstructions?.message}
          hint="Dietary needs, serving time, access to the venue…"
        >
          <Textarea
            id="booking-notes"
            rows={4}
            className="bg-white"
            aria-invalid={Boolean(errors.specialInstructions)}
            aria-describedby={describedBy("booking-notes", errors.specialInstructions?.message, "hint")}
            {...register("specialInstructions")}
          />
        </Field>

        <Button type="submit" className="h-11 w-full text-base sm:w-auto sm:px-6" disabled={submit.isPending}>
          {submit.isPending ? "Sending request…" : "Send booking request"}
        </Button>
      </form>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="relative aspect-[16/9] bg-mist">
            {pkg.image && <RemoteImage src={pkg.image} alt="" fill sizes="352px" className="object-cover" />}
          </div>
          <div className="p-5">
            {pkg.categoryName && <p className="text-sm text-brass">{pkg.categoryName}</p>}
            <h2 className="mt-1 text-xl text-leaf">{pkg.name}</h2>
            <p className="text-sm text-muted-foreground">by {pkg.caterer}</p>

            <dl className="mt-5 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Price per guest</dt>
                <dd>{formatBDT(pkg.pricePerPerson)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Guests</dt>
                <dd>{validGuests ? pluralize(guests, "guest") : "—"}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t pt-3">
                <dt className="font-medium">Total</dt>
                <dd className="text-2xl font-semibold text-ink" aria-live="polite">
                  {validGuests ? formatBDT(pkg.pricePerPerson * guests) : "—"}
                </dd>
              </div>
            </dl>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <CalendarCheck className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden="true" /> Nothing to pay now. The caterer confirms first.
              </li>
              <li className="flex gap-2">
                <CreditCard className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden="true" /> You pay the full total online once the event is served.
              </li>
              <li className="flex gap-2">
                <Users className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden="true" /> The price is fixed per guest. The total is checked again on our side.
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
