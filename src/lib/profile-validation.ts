import { z } from "zod";

// Same phone rule as sign-up (src/lib/validation.ts) and the server (validation/admin.ts).
const PHONE = /^\+?[0-9\s-]{7,15}$/;
const optionalImage = z.union([z.literal(""), z.url("Enter a valid image URL")]);

export const personalSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name must be at most 60 characters"),
  phone: z.union([z.literal(""), z.string().trim().regex(PHONE, "Enter a valid phone number")]),
  image: optionalImage,
});
export type PersonalValues = z.infer<typeof personalSchema>;

export const businessSchema = z.object({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(80, "Business name must be at most 80 characters"),
  description: z.string().trim().max(1000, "Description must be at most 1000 characters"),
  phone: z.string().trim().regex(PHONE, "Enter a valid contact number"),
  address: z.string().trim().min(5, "Enter the full business address").max(200, "Address must be at most 200 characters"),
  image: optionalImage,
});
export type BusinessValues = z.infer<typeof businessSchema>;
