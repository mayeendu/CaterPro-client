import { z } from "zod";
import { CATEGORY_ICONS, FOOD_CATEGORIES } from "@/types/catalog";

// Same rules as the server (CaterPro-server/src/validation/catalog.ts), so errors show before submitting.
const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const imageUrl = z.httpUrl("Enter a valid image URL (http or https)").max(500);
const optionalImage = z.union([imageUrl, z.literal("")]);
const wholeNumber = (label: string, min: number, max: number, unit = "") =>
  z
    .number({ error: `${label} is required` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be at least ${min.toLocaleString("en-IN")}${unit}`)
    .max(max, `${label} must be at most ${max.toLocaleString("en-IN")}${unit}`);

export const categoryFormSchema = z.object({
  name: text(2, 50, "Name"),
  description: text(10, 300, "Description"),
  icon: z.enum(CATEGORY_ICONS, { error: "Pick an icon" }),
  image: optionalImage,
});
export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const menuItemFormSchema = z.object({
  name: text(2, 60, "Item name"),
  description: text(5, 200, "Description"),
  foodCategory: z.enum(FOOD_CATEGORIES, { error: "Pick a food category" }),
  image: optionalImage,
});

export const packageFormSchema = z.object({
  name: text(3, 80, "Package name"),
  description: text(20, 1000, "Description"),
  categoryId: z.string().min(1, "Pick a category"),
  images: z
    .array(z.object({ url: imageUrl }))
    .min(1, "Add at least one image")
    .max(5, "Add at most 5 images"),
  pricePerPerson: wholeNumber("Price per person", 50, 100000, " BDT"),
  minGuests: wholeNumber("Minimum guests", 1, 5000),
  additionalInfo: z.string().trim().max(1000, "Additional information must be at most 1000 characters"),
  isAvailable: z.boolean(),
  menuItems: z.array(menuItemFormSchema).min(1, "Add at least one menu item").max(50, "A package can have at most 50 menu items"),
});
export type PackageFormValues = z.infer<typeof packageFormSchema>;

// Shape the API expects.
export function toPackagePayload(values: PackageFormValues) {
  return { ...values, images: values.images.map((image) => image.url) };
}
