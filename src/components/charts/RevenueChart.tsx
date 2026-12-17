"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatBDT, pluralize } from "@/lib/format";
import type { MonthRevenue } from "@/types/stats";

const monthLabel = (month: string, long = false) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: long ? "long" : "short", year: long ? "numeric" : undefined, timeZone: "UTC" });

// 12,345 -> "12K", 1,250,000 -> "1.3M": compact ticks for an axis that reaches large values.
const compact = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : n >= 10_000 ? `${Math.round(n / 1000)}K` : n.toLocaleString("en-IN"));

function RevenueTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const row = active ? (payload?.[0]?.payload as MonthRevenue | undefined) : undefined;
  if (!row) return null;
  return (
    <div className="rounded-lg border bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-ink">{monthLabel(row.month, true)}</p>
      <p className="text-ink">{formatBDT(row.amount)}</p>
      <p className="text-muted-foreground">{pluralize(row.payments, "payment")}</p>
    </div>
  );
}

// Money received per month over the last year: one series, so no legend; the card title names it.
export function RevenueChart({ data }: { data: MonthRevenue[] }) {
  return (
    <div
      className="h-64"
      role="img"
      aria-label={`Revenue by month. ${data.map((d) => `${monthLabel(d.month, true)}: ${formatBDT(d.amount)}`).join("; ")}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
          <XAxis
            dataKey="month"
            tickFormatter={(m) => monthLabel(m)}
            tickLine={false}
            axisLine={{ stroke: "var(--chart-grid)" }}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            interval="preserveStartEnd"
            minTickGap={8}
          />
          <YAxis
            tickFormatter={compact}
            tickLine={false}
            axisLine={false}
            width={48}
            allowDecimals={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <Tooltip content={RevenueTooltip} cursor={{ fill: "var(--mist)", opacity: 0.6 }} />
          <Bar dataKey="amount" fill="var(--chart-series)" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export { monthLabel };
