"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useToggleWishlist, useWishlistIds } from "./useWishlist";

// Heart on package cards ("icon") or a full-width button on the package page ("full").
// Signed-out visitors are sent to log in; managers and admins don't see it.
export function WishlistButton({ packageId, packageName, variant = "icon", className }: { packageId: string; packageName: string; variant?: "icon" | "full"; className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const isCustomer = session?.user.role === "customer";
  const ids = useWishlistIds(isCustomer);
  const toggle = useToggleWishlist();

  if (isPending || (session && !isCustomer)) return null;

  const iconClass = "absolute top-3 right-3 z-10 size-10 rounded-full bg-white/95 text-ink shadow-sm backdrop-blur hover:bg-white";

  if (!session) {
    const href = `/login?redirect=${encodeURIComponent(pathname)}`;
    return variant === "icon" ? (
      <Link href={href} aria-label={`Log in to save ${packageName}`} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), iconClass, className)}>
        <Heart className="size-5" aria-hidden="true" />
      </Link>
    ) : (
      <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "h-11 text-base", className)}>
        <Heart aria-hidden="true" /> Log in to save
      </Link>
    );
  }

  const saved = ids.data?.has(packageId) ?? false;
  const onClick = () =>
    toggle.mutate(
      { packageId, save: !saved },
      {
        onSuccess: () =>
          saved
            ? toast(`Removed ${packageName} from your wishlist`)
            : toast.success(`Saved ${packageName}`, { action: { label: "View wishlist", onClick: () => router.push("/dashboard/customer/wishlist") } }),
        onError: (error) => toast.error(errorMessage(error, "Your wishlist couldn't be updated")),
      }
    );

  const heart = <Heart aria-hidden="true" className={cn(variant === "icon" && "size-5", saved && "fill-pomegranate text-pomegranate")} />;
  return variant === "icon" ? (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${packageName} from wishlist` : `Save ${packageName} to wishlist`}
      disabled={ids.isPending}
      onClick={onClick}
      className={cn(iconClass, className)}
    >
      {heart}
    </Button>
  ) : (
    <Button type="button" variant="outline" aria-pressed={saved} disabled={ids.isPending} onClick={onClick} className={cn("h-11 text-base", className)}>
      {heart} {saved ? "Saved to wishlist" : "Save to wishlist"}
    </Button>
  );
}
