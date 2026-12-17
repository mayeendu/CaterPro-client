import { RemoteImage } from "@/components/shared/RemoteImage";
import { cn } from "@/lib/utils";
import { FOOD_CATEGORIES } from "@/types/catalog";

type Item = { id?: string; name: string; description: string; foodCategory: string; image?: string | null };

// A package's menu set like a printed menu: grouped by course, names joined to the course by dotted leaders.
export function PrintedMenu({
  items,
  title,
  subtitle,
  compact = false,
  className,
}: {
  items: Item[];
  title: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}) {
  const courses = FOOD_CATEGORIES.map((course) => ({
    course,
    items: items.filter((item) => item.foodCategory === course),
  })).filter((c) => c.items.length > 0);

  return (
    <div
      className={cn(
        "relative rounded-sm bg-[#fbf8ef] text-ink shadow-[0_18px_50px_-24px_rgba(10,30,20,0.45)]",
        compact ? "px-6 py-7" : "px-6 py-9 sm:px-10",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-brass/50" />
      <p className={cn("text-center font-heading text-leaf", compact ? "text-lg" : "text-2xl")}>{title}</p>
      {subtitle && <p className="mt-1 text-center text-sm text-muted-foreground">{subtitle}</p>}

      {courses.length === 0 ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">Menu items you add appear here.</p>
      ) : (
        <div className={cn("space-y-6", compact ? "mt-6" : "mt-8")}>
          {courses.map(({ course, items }) => (
            <section key={course} aria-label={course}>
              <h3 className="text-center font-sans text-sm font-semibold tracking-wide text-brass">{course}</h3>
              <ul className="mt-3 space-y-3">
                {items.map((item, i) => (
                  <li key={item.id ?? `${course}-${i}`} className="flex gap-3">
                    {!compact && item.image && (
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-brass/30">
                        <RemoteImage src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-medium">{item.name || "Untitled item"}</span>
                        <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-3px] border-b-2 border-dotted border-ink/20" />
                      </div>
                      {item.description && (
                        <p className={cn("text-sm text-muted-foreground", compact && "line-clamp-1")}>{item.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
