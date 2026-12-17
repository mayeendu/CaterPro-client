import { z } from "zod";

export const CONTACT_TOPICS = [
  { value: "general", label: "General question" },
  { value: "booking", label: "Help with a booking" },
  { value: "partner", label: "Become a catering partner" },
  { value: "feedback", label: "Feedback" },
] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

// Same rules as the server (validation/contact.ts).
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Name must be at most 60 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number")]),
  topic: z.enum(["general", "booking", "partner", "feedback"], { error: "Pick a topic" }),
  message: z.string().trim().min(10, "Your message should be at least 10 characters").max(2000, "Keep your message under 2000 characters"),
});
export type ContactValues = z.infer<typeof contactSchema>;
