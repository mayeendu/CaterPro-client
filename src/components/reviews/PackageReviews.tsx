"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { MessageSquareQuote } from "lucide-react";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { API_URL } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiResponse } from "@/types/catalog";
import type { PackageReviews as Data } from "@/types/reviews";
import { Stars } from "./Stars";

async function load(packageId: string, page: number) {
  const res = await fetch(`${API_URL}/api/reviews?packageId=${packageId}&page=${page}&limit=5`);
  if (!res.ok) throw new Error("Reviews couldn't load");
  return ((await res.json()) as ApiResponse<Data>).data;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

// Reviews from customers whose events with this package are completed and paid.
export function PackageReviews({ packageId }: { packageId: string }) {
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ["reviews", packageId, page], queryFn: () => load(packageId, page), placeholderData: keepPreviousData });

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-14 scroll-mt-24">
      <h2 id="reviews-heading" className="text-2xl text-leaf">
        Reviews
      </h2>
      {q.isPending ? (
        <Skeleton className="mt-4 h-48 rounded-xl" />
      ) : q.isError ? (
        <p className="mt-3 text-muted-foreground">Reviews couldn&apos;t load right now.</p>
      ) : q.data.total === 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-dashed bg-white p-5 text-ink/75">
          <MessageSquareQuote className="mt-0.5 size-5 shrink-0 text-brass" aria-hidden="true" />
          <p>No reviews yet. Customers can review this package after their event is completed and paid.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-8 lg:grid-cols-[16rem_1fr]">
          <div className="rounded-xl border bg-white p-5">
            <p className="font-heading text-4xl text-leaf">{q.data.average?.toFixed(1)}</p>
            <Stars value={q.data.average ?? 0} className="mt-1" />
            <p className="mt-1 text-sm text-muted-foreground">{pluralize(q.data.total, "review")}</p>
            <dl className="mt-4 space-y-1.5 text-sm">
              {(["5", "4", "3", "2", "1"] as const).map((r) => (
                <div key={r} className="flex items-center gap-2">
                  <dt className="w-12 shrink-0 text-ink/70">{r} star</dt>
                  <dd className="flex flex-1 items-center gap-2">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist" aria-hidden="true">
                      <span className="block h-full rounded-full bg-brass" style={{ width: `${(q.data.byRating[r] / q.data.total) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right tabular-nums text-ink/70">{q.data.byRating[r]}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <ul className={cn("divide-y rounded-xl border bg-white", q.isPlaceholderData && "opacity-60")}>
              {q.data.items.map((r) => (
                <li key={r._id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2.5">
                      <UserAvatar name={r.customer.name} image={r.customer.image} />
                      <span className="text-sm">
                        <span className="block font-semibold text-ink">{r.customer.name}</span>
                        <span className="block text-muted-foreground">
                          {r.eventType}, {dateFmt.format(new Date(r.createdAt))}
                        </span>
                      </span>
                    </span>
                    <Stars value={r.rating} />
                  </div>
                  <p className="mt-3 whitespace-pre-line text-ink/85">{r.comment}</p>
                </li>
              ))}
            </ul>
            <Pagination className="mt-4" page={q.data.page} totalPages={q.data.totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </section>
  );
}
