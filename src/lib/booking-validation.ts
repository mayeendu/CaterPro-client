import { z } from "zod";
import { addDays, todayInDhaka } from "@/lib/dates";
import { formatBDT } from "@/lib/format";
import { EVENT_TYPES } from "@/types/bookings";
import { MAX_ONLINE_TOTAL } from "@/types/payments";

// Same rules as CaterPro-server/src/validation/bookings.ts, plus the package's minimum guests and the online payment limit.
export function bookingFormSchema(minGuests: number, pricePerPerson: number) {
  const maxGuests = Math.min(5000, Math.floor(MAX_ONLINE_TOTAL / pricePerPerson));
  return z.object({
    eventType: z.enum(EVENT_TYPES, { error: "Pick an event type" }),
    eventDate: z
      .string()
      .min(1, "Pick the event date")
      .superRefine((value, ctx) => {
        if (!value) return;
        const today = todayInDhaka();
        if (value < addDays(today, 1)) ctx.addIssue({ code: "custom", message: "Pick a date from tomorrow onwards" });
        else if (value > addDays(today, 365)) ctx.addIssue({ code: "custom", message: "Pick a date within the next 12 months" });
      }),
    location: z.string().trim().min(5, "Enter the full event address").max(200, "Location must be at most 200 characters"),
    guestCount: z
      .number({ error: "Enter the number of guests" })
      .int("Guest count must be a whole number")
      .min(minGuests, `This package needs at least ${minGuests} guests`)
      .max(
        maxGuests,
        maxGuests < 5000
          ? `The total can be at most ${formatBDT(MAX_ONLINE_TOTAL)} to pay online, so up to ${maxGuests.toLocaleString("en-IN")} guests`
          : "Guest count must be at most 5,000"
      ),
    specialInstructions: z.string().trim().max(1000, "Special instructions must be at most 1000 characters"),
  });
}
export type BookingFormValues = z.infer<ReturnType<typeof bookingFormSchema>>;
