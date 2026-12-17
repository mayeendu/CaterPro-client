// Mirrors the Express API's catalog data. Keep in step with CaterPro-server/src/constants/catalog.ts.
export const CATEGORY_ICONS = [
  "utensils",
  "heart",
  "briefcase",
  "cake",
  "trees",
  "users",
  "party-popper",
  "graduation-cap",
  "baby",
  "moon-star",
  "coffee",
  "sparkles",
] as const;
export type CategoryIconName = (typeof CATEGORY_ICONS)[number];

export const FOOD_CATEGORIES = ["Appetizer", "Soup", "Salad", "Main Course", "Side Dish", "Dessert", "Beverage"] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

export const PACKAGE_SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;
export type PackageSort = (typeof PACKAGE_SORTS)[number]["value"];

export interface Category {
  _id: string;
  name: string;
  description: string;
  icon: CategoryIconName;
  image: string | null;
  packageCount?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  foodCategory: FoodCategory;
  image: string | null;
}

export interface PackageCard {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  isAvailable: boolean;
  hiddenByAdmin: boolean;
  menuCount: number;
  category: { _id: string; name: string; icon: CategoryIconName } | null;
  manager?: { _id: string; name: string; status?: string };
  createdAt: string;
  updatedAt: string;
}

export interface PackageDetail {
  _id: string;
  name: string;
  description: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo: string;
  isAvailable: boolean;
  hiddenByAdmin: boolean;
  isPublic: boolean;
  categoryId: string;
  managerId: string;
  menuItems: MenuItem[];
  category?: Category;
  manager?: { _id: string; name: string; image?: string | null; status?: string; createdAt?: string };
  business?: {
    businessName?: string;
    description?: string;
    phone?: string;
    address?: string;
    image?: string;
  };
  rating?: { average: number | null; count: number };
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
