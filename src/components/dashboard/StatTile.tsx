import Link from "next/link";
import { cn } from "@/lib/utils";

// One headline number: label, value, and a short line of context. Links when there is a page behind the number.
export function StatTile({ label, value, note, href, className }: { label: string; value: string; note?: string; href?: string; className?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
      {note && <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>}
    </>
  );
  const base = "block rounded-xl border bg-white p-4";
  return href ? (
    <Link
      href={href}
      className={cn(base, "transition-colors hover:border-leaf/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none", className)}
    >
      {body}
    </Link>
  ) : (
    <div className={cn(base, className)}>{body}</div>
  );
}
