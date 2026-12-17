export interface Review {
  _id: string;
  rating: number;
  comment: string;
  eventType: string;
  packageId: string;
  packageName: string;
  createdAt: string;
  customer: { name: string; image?: string | null };
}

export interface PackageReviews {
  items: Review[];
  average: number | null;
  byRating: Record<"1" | "2" | "3" | "4" | "5", number>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicStats {
  packages: number;
  caterers: number;
  categories: number;
  completedEvents: number;
  reviews: number;
  averageRating: number | null;
}
