"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, MapPin, Phone, Users } from "lucide-react";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/StatusBadges";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { QueryError } from "@/components/shared/QueryError";
import { Button, buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { addDays, todayInDhaka } from "@/lib/dates";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/types/bookings";
import type { CalendarEvent } from "@/types/calendar";
import type { ApiResponse } from "@/types/catalog";

// Weeks start on Saturday, as they do in Bangladesh.
const WEEKDAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const CHIP: Record<string, string> = {
  confirmed: "border-l-leaf/50 bg-leaf/8 text-leaf",
  preparation: "border-l-brass bg-brass/12 text-[#6e4f12]",
  in_progress: "border-l-leaf bg-leaf text-white",
  completed: "border-l-ink/30 bg-mist text-ink/70",
};
const DOT: Record<string, string> = {
  confirmed: "bg-leaf/50",
  preparation: "bg-brass",
  in_progress: "bg-leaf",
  completed: "bg-ink/30",
};
const LEGEND: { status: BookingStatus; label: string }[] = [
  { status: "confirmed", label: "Confirmed" },
  { status: "preparation", label: "Preparing" },
  { status: "in_progress", label: "In progress" },
  { status: "completed", label: "Completed" },
];

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
const dayLabel = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

function shiftMonth(month: string, by: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

// The days shown for a month: whole weeks from the Saturday on or before the 1st.
function monthGrid(month: string) {
  const first = `${month}-01`;
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 1) % 7;
  const daysInMonth = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  const cells = Math.ceil((lead + daysInMonth) / 7) * 7;
  const start = addDays(first, -lead);
  return Array.from({ length: cells }, (_, i) => addDays(start, i));
}

export function EventCalendar() {
  const today = todayInDhaka();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState<string | null>(today);
  const days = monthGrid(month);
  const from = days[0];
  const to = days[days.length - 1];

  const query = useQuery({
    queryKey: ["bookings", "calendar", from, to],
    queryFn: async () => (await api<ApiResponse<CalendarEvent[]>>(`/api/bookings/calendar?from=${from}&to=${to}`)).data,
    placeholderData: keepPreviousData,
  });

  const byDay = new Map<string, CalendarEvent[]>();
  for (const e of query.data ?? []) {
    const day = e.eventDate.slice(0, 10);
    byDay.set(day, [...(byDay.get(day) ?? []), e]);
  }
  const inMonth = (query.data ?? []).filter((e) => e.eventDate.startsWith(month));
  const guests = inMonth.reduce((sum, e) => sum + e.guestCount, 0);
  const selectedEvents = selected ? (byDay.get(selected) ?? []) : [];

  const go = (next: string) => {
    setMonth(next);
    setSelected(next === today.slice(0, 7) ? today : null);
  };

  return (
    <>
      <PageHeader
        title="Event calendar"
        description="Your accepted bookings by event date. Select a day to see its events."
        actions={
          <Link href="/dashboard/manager/events" className={buttonVariants({ variant: "outline", className: "h-10 bg-white px-4" })}>
            List view
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="calendar-month" className="rounded-xl border bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <div>
              <h2 id="calendar-month" className="text-xl text-leaf" aria-live="polite">
                {monthLabel(month)}
              </h2>
              <p className="text-sm text-muted-foreground">
                {query.isPending ? "Loading events…" : inMonth.length ? `${pluralize(inMonth.length, "event")}, ${pluralize(guests, "guest")}` : "No events this month"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" className="h-9 px-3" onClick={() => go(today.slice(0, 7))} disabled={month === today.slice(0, 7)}>
                Today
              </Button>
              <Button variant="ghost" size="icon" className="size-9" aria-label="Previous month" onClick={() => go(shiftMonth(month, -1))}>
                <ChevronLeft />
              </Button>
              <Button variant="ghost" size="icon" className="size-9" aria-label="Next month" onClick={() => go(shiftMonth(month, 1))}>
                <ChevronRight />
              </Button>
            </div>
          </div>

          {query.isError ? (
            <div className="p-4">
              <QueryError error={query.error} retry={() => query.refetch()} />
            </div>
          ) : (
            <div className={cn("p-2 sm:p-3", query.isPlaceholderData && "opacity-60")}>
              <div className="grid grid-cols-7 pb-1 text-center text-xs font-medium text-muted-foreground" aria-hidden="true">
                {WEEKDAYS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1" role="grid" aria-labelledby="calendar-month">
                {Array.from({ length: days.length / 7 }, (_, w) => (
                  <div key={w} role="row" className="contents">
                    {days.slice(w * 7, w * 7 + 7).map((day) => {
                      const events = byDay.get(day) ?? [];
                      const outside = !day.startsWith(month);
                      const isToday = day === today;
                      const isSelected = day === selected;
                      return (
                        <div key={day} role="gridcell" aria-selected={isSelected}>
                          <button
                            type="button"
                            onClick={() => setSelected(day)}
                            aria-label={`${dayLabel(day)}: ${events.length ? pluralize(events.length, "event") : "no events"}`}
                            className={cn(
                              "flex h-16 w-full flex-col rounded-lg border p-1 text-left transition-colors sm:h-28 sm:p-1.5",
                              "hover:border-leaf/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                              outside ? "border-transparent bg-rice/60 text-ink/35" : "border-mist bg-white",
                              isSelected && "border-leaf bg-mist/40"
                            )}
                          >
                            <span
                              className={cn(
                                "flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                                isToday && "bg-leaf font-semibold text-white"
                              )}
                            >
                              {Number(day.slice(8))}
                            </span>
                            {/* Phones: a dot per event. Larger screens: the package names. */}
                            <span className="mt-auto flex flex-wrap gap-0.5 sm:hidden" aria-hidden="true">
                              {events.slice(0, 4).map((e) => (
                                <span key={e._id} className={cn("size-1.5 rounded-full", DOT[e.status])} />
                              ))}
                            </span>
                            <span className="mt-1 hidden min-w-0 flex-col gap-0.5 sm:flex" aria-hidden="true">
                              {events.slice(0, 2).map((e) => (
                                <span key={e._id} className={cn("truncate rounded-sm border-l-2 px-1 py-0.5 text-[0.7rem] leading-tight", CHIP[e.status])}>
                                  {e.packageName}
                                </span>
                              ))}
                              {events.length > 2 && <span className="px-1 text-[0.7rem] text-muted-foreground">+{events.length - 2} more</span>}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 px-1 pt-3 text-xs text-muted-foreground">
                {LEGEND.map((l) => (
                  <li key={l.status} className="flex items-center gap-1.5">
                    <span className={cn("size-2.5 rounded-full", DOT[l.status])} aria-hidden="true" />
                    {l.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="day-heading" className="rounded-xl border bg-white p-4 xl:self-start">
          <h2 id="day-heading" className="text-lg text-leaf">
            {selected ? dayLabel(selected) : "Select a day"}
          </h2>
          {!selected ? (
            <p className="mt-2 text-sm text-muted-foreground">Pick a day on the calendar to see its events.</p>
          ) : selectedEvents.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">{query.isPending ? "Loading…" : "No events on this day."}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {selectedEvents.map((e) => (
                <li key={e._id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap gap-1.5">
                    <BookingStatusBadge status={e.status} />
                    <PaymentStatusBadge status={e.paymentStatus} bookingStatus={e.status} />
                  </div>
                  <p className="mt-2 font-semibold text-ink">{e.packageName}</p>
                  <p className="text-sm text-ink/75">
                    {e.eventType} for {e.customer?.name ?? "a customer"}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <li className="flex items-center gap-1.5">
                      <Users className="size-3.5 shrink-0" aria-hidden="true" /> {pluralize(e.guestCount, "guest")}
                    </li>
                    <li className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {e.location}
                    </li>
                    {e.customer?.phone && (
                      <li className="flex items-center gap-1.5">
                        <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                        <a href={`tel:${e.customer.phone}`} className="hover:text-leaf hover:underline">
                          {e.customer.phone}
                        </a>
                      </li>
                    )}
                  </ul>
                  <Link href={`/dashboard/manager/bookings/${e._id}`} className="mt-3 inline-block text-sm font-medium text-leaf hover:underline">
                    Open booking
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
