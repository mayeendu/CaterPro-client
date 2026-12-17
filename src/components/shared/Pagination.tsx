import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Pages to show: first, last, and the current page with its neighbours; gaps become "…".
function pageList(page: number, totalPages: number): (number | "gap")[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

type Props = {
  page: number;
  totalPages: number;
  className?: string;
} & ({ hrefFor: (page: number) => string; onPageChange?: never } | { onPageChange: (page: number) => void; hrefFor?: never });

// Works with links (server-rendered lists) or a callback (client-side lists).
export function Pagination({ page, totalPages, className, hrefFor, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const item = (target: number, content: React.ReactNode, label: string, current = false, disabled = false) => {
    const classes = cn(
      buttonVariants({ variant: current ? "default" : "outline" }),
      "size-9 p-0",
      disabled && "pointer-events-none opacity-40"
    );
    if (hrefFor && !disabled) {
      return (
        <Link href={hrefFor(target)} className={classes} aria-label={label} aria-current={current ? "page" : undefined} scroll>
          {content}
        </Link>
      );
    }
    return (
      <button
        type="button"
        className={classes}
        aria-label={label}
        aria-current={current ? "page" : undefined}
        disabled={disabled}
        onClick={() => onPageChange?.(target)}
      >
        {content}
      </button>
    );
  };

  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-center gap-1.5", className)}>
      {item(page - 1, <ChevronLeft />, "Previous page", false, page <= 1)}
      {pageList(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden="true">
            …
          </span>
        ) : (
          <span key={p}>{item(p, p, `Page ${p}`, p === page)}</span>
        )
      )}
      {item(page + 1, <ChevronRight />, "Next page", false, page >= totalPages)}
    </nav>
  );
}
