import "server-only";
import { cache } from "react";
import { publicApi } from "@/lib/api";
import type { ApiResponse, Category, PackageCard, PackageDetail } from "@/types/catalog";
import type { PublicStats, Review } from "@/types/reviews";

// Public reads for the home and About pages. cache() shares one request between sections of the same page.
export const getFeatured = cache(() => publicApi<ApiResponse<PackageCard[]>>("/api/packages/featured").then((r) => r.data));
export const getCategories = cache(() => publicApi<ApiResponse<Category[]>>("/api/categories").then((r) => r.data));
export const getPublicStats = cache(() => publicApi<ApiResponse<PublicStats>>("/api/stats/public").then((r) => r.data));
export const getTestimonials = cache(() => publicApi<ApiResponse<Review[]>>("/api/reviews/featured").then((r) => r.data));
export const getPackage = cache((id: string) => publicApi<ApiResponse<PackageDetail>>(`/api/packages/${id}`).then((r) => r.data));
