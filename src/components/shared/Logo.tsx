import Link from "next/link";
import { cn } from "@/lib/utils";

// A cloche (serving dome) mark beside the wordmark.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <circle cx="16" cy="7.5" r="2" fill="currentColor" />
      <path d="M4 22a12 12 0 0 1 24 0Z" fill="currentColor" />
      <rect x="2" y="23.5" width="28" height="2.5" rx="1.25" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, tone = "leaf" }: { className?: string; tone?: "leaf" | "light" }) {
  return (
    <Link
      href="/"
      aria-label="CaterPro home"
      className={cn(
        "inline-flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass",
        tone === "leaf" ? "text-leaf" : "text-[#f6f8f3]",
        className
      )}
    >
      <LogoMark className={tone === "leaf" ? "text-leaf" : "text-brass"} />
      <span className="font-heading text-2xl leading-none">CaterPro</span>
    </Link>
  );
}
