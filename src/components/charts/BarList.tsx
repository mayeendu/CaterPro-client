// Ranked horizontal bars: a name, a bar and one number per row. One hue, so it never competes with status colors.
export function BarList({
  rows,
  format = (n) => n.toLocaleString("en-IN"),
  describe,
}: {
  rows: { label: string; value: number; href?: string }[];
  format?: (n: number) => string;
  describe?: (row: { label: string; value: number }) => string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} title={describe?.(row)}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-ink">{row.label}</span>
            <span className="shrink-0 font-medium tabular-nums text-ink">{format(row.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-chart-grid" aria-hidden="true">
            {row.value > 0 && (
              <div className="h-2 rounded-full bg-chart-series" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
