import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

// Read-only star rating. The label carries the value, so the stars themselves are hidden from screen readers.
export function Stars({ value, className, size = "size-4" }: { value: number; className?: string; size?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(size, n <= Math.round(value) ? "fill-brass text-brass" : "fill-transparent text-brass/35")}
        />
      ))}
    </span>
  );
}
