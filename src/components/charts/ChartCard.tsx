"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export type TableColumn<Row> = { label: string; value: (row: Row) => React.ReactNode; numeric?: boolean };

// Frame for every chart: title, one-line description, and a switch to the same data as a table.
export function ChartCard<Row>({
  title,
  description,
  rows,
  columns,
  children,
  className,
  empty,
}: {
  title: string;
  description?: string;
  rows: Row[];
  columns: TableColumn<Row>[];
  children: React.ReactNode;
  className?: string;
  empty?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("rounded-xl border bg-white p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id={headingId} className="text-lg text-leaf">
            {title}
          </h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {rows.length > 0 && !empty && (
          <button
            type="button"
            aria-pressed={asTable}
            onClick={() => setAsTable((v) => !v)}
            className="shrink-0 rounded-md px-2 py-1 text-sm text-leaf hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {asTable ? "Show chart" : "Show table"}
          </button>
        )}
      </div>
      {empty ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{empty}</p>
      ) : asTable ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={cn("py-2 pr-3 font-medium", c.numeric && "text-right")}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.label} className={cn("py-2 pr-3", c.numeric && "text-right tabular-nums")}>
                      {c.value(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </section>
  );
}
