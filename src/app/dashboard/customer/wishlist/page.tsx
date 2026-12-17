import type { Metadata } from "next";
import { WishlistBoard } from "@/components/wishlist/WishlistBoard";

export const metadata: Metadata = { title: "Wishlist" };
export const instant = false;

export default function CustomerWishlistPage() {
  return <WishlistBoard />;
}
