import { z } from "zod";
import { addDays, todayInDhaka } from "@/lib/dates";
import { EVENT_TYPES } from "@/types/bookings";

// Same rules as CaterPro-server/src/validation/bookings.ts, plus the package's minimum guests.
export function bookingFormSchema(minGuests: number) {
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
      .max(5000, "Guest count must be at most 5,000"),
    specialInstructions: z.string().trim().max(1000, "Special instructions must be at most 1000 characters"),
  });
}
export type BookingFormValues = z.infer<ReturnType<typeof bookingFormSchema>>;
