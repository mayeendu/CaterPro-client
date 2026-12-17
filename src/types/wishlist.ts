import type { PackageCard } from "./catalog";

export interface WishlistEntry {
  savedAt: string;
  // False when the package was paused, hidden or its caterer left: it can't be booked for now.
  available: boolean;
  package: PackageCard;
}
