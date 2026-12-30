"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { istDate } from "@/lib/booking/time";
import type { CalendarBooking, DayData } from "@/lib/data/calendar";
import { formatTime, istMinutes, toClock } from "@/lib/format";
import { cn } from "@/lib/utils";

const OPEN = 9 * 60;
const CLOSE = 21 * 60;
const QUARTERS = (CLOSE - OPEN) / 15;
/** Height of `minutes` in grid rows; --q is the height of 15 minutes. */
const rows = (minutes: number) => `calc(var(--q) * ${minutes / 15})`;
const hourLabel = (min: number) => `${((min / 60 + 11) % 12) + 1} ${min < 720 ? "AM" : "PM"}`;

/** Minutes of the shown day when `person` isn't working: outside hours, or on time off. */
function offRanges(person: DayData["staff"][number], date: string) {
  const dayStart = new Date(`${date}T00:00:00+05:30`).getTime();
  const minute = (value: Date) => (value.getTime() - dayStart) / 60_000;
  const hours = person.workingHours[0];
  const ranges = hours ? [[OPEN, hours.startMin], [hours.endMin, CLOSE]] : [[OPEN, CLOSE]];
  ranges.push(...person.timeOff.map((t) => [minute(t.startAt), minute(t.endAt)]));
  return ranges
    .map(([from, to]) => [Math.max(from, OPEN), Math.min(to, CLOSE)])
    .filter(([from, to]) => to > from);
}

function useNow() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** One day, one column per staff member, 9 AM to 9 PM on a 15-minute grid. */
export function DayGrid({
  date, staff, bookings, highlightId, onBlock, onEmpty,
}: {
  date: string;
  staff: DayData["staff"];
  bookings: CalendarBooking[];
  highlightId?: string;
  onBlock: (booking: CalendarBooking) => void;
  onEmpty: (staffId: string, startAt: Date) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const now = useNow();
  const isToday = now && istDate(now) === date;
  const nowMin = now ? istMinutes(now) : 0;

  const arrived = bookings.some((b) => b.id === highlightId);

  // Open on the new booking, else an hour before now.
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const target = bookings.find((b) => b.id === highlightId);
    const current = new Date();
    const min = target ? istMinutes(target.startAt) : istDate(current) === date ? istMinutes(current) : OPEN;
    const quarter = box.querySelector<HTMLElement>("[data-column]")!.offsetHeight / QUARTERS;
    box.scrollTop = Math.max(0, ((min - 60 - OPEN) / 15) * quarter);
    // Only when the day or the new booking changes, not on every refresh.
  }, [date, highlightId, arrived]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!staff.length) return <EmptyState title="No staff yet" hint="Add staff in Setup to see the calendar." />;

  return (
    <div ref={scroller} className="h-full overflow-auto bg-card [--q:44px] md:[--q:18px]">
      <div className="flex min-w-full">
        <div className="sticky left-0 z-20 w-16 shrink-0 border-r bg-card">
          <div className="sticky top-0 z-10 h-14 border-b bg-card" />
          <div className="relative" style={{ height: rows(CLOSE - OPEN) }}>
            {isToday && nowMin >= OPEN && nowMin <= CLOSE && (
              <span className="absolute inset-x-0.5 z-10 -translate-y-1/2 rounded-full border border-destructive bg-card text-center text-[10px] text-destructive" style={{ top: rows(nowMin - OPEN) }}>
                {formatTime(now)}
              </span>
            )}
            {Array.from({ length: (CLOSE - OPEN) / 60 }, (_, i) => (
              <span key={i} className="absolute right-1 text-xs text-muted-foreground" style={{ top: rows(i * 60) }}>
                {hourLabel(OPEN + i * 60)}
              </span>
            ))}
          </div>
        </div>
        {staff.map((person) => (
          <div key={person.id} className="min-w-40 flex-1 border-r">
            <div className="sticky top-0 z-10 flex h-14 items-center justify-center gap-2 border-b bg-card px-2 font-medium">
              <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                {person.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="truncate">{person.name}</span>
            </div>
            <div
              data-column
              className="relative cursor-pointer"
              style={{ height: rows(CLOSE - OPEN) }}
              onClick={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const min = OPEN + Math.floor(((e.clientY - box.top) / box.height) * QUARTERS) * 15;
                onEmpty(person.id, new Date(`${date}T${toClock(min)}:00+05:30`));
              }}
            >
              {Array.from({ length: QUARTERS }, (_, i) => (
                <div key={i} className={cn("border-b border-border/50", i % 4 === 3 && "border-border")} style={{ height: "var(--q)" }} />
              ))}
              {offRanges(person, date).map(([from, to]) => (
                <div key={`${from}-${to}`} aria-hidden className="off-hours pointer-events-none absolute inset-x-0" style={{ top: rows(from - OPEN), height: rows(to - from) }} />
              ))}
              {bookings
                .filter((b) => b.staffId === person.id)
                .map((booking) => {
                  const start = Math.max(istMinutes(booking.startAt), OPEN);
                  const end = Math.min(istMinutes(booking.startAt) + (booking.endAt.getTime() - booking.startAt.getTime()) / 60_000, CLOSE);
                  if (end <= start) return null;
                  const customer = booking.customer.name ?? booking.customer.phone;
                  const short = end - start <= 15;
                  return (
                    <button
                      key={booking.id}
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onBlock(booking); }}
                      className={cn(
                        "absolute inset-x-0.5 flex flex-col overflow-hidden rounded border border-card px-1.5 text-left text-xs leading-4",
                        end - start > 45 && "py-1",
                        now && booking.endAt <= now && "opacity-70",
                        booking.id === highlightId && "booking-highlight",
                      )}
                      style={{ top: rows(start - OPEN), height: rows(end - start), backgroundColor: `var(--service-${booking.color})` }}
                    >
                      {!short && <span className="truncate">{formatTime(booking.startAt)} – {formatTime(booking.endAt)}</span>}
                      <span className="flex items-center gap-1">
                        <span className="truncate font-semibold">{short ? `${customer} · ${booking.service.name}` : customer}</span>
                        {booking.byAi && <span className="shrink-0 rounded bg-card px-1 text-[10px] leading-3 text-primary">AI</span>}
                      </span>
                      {end - start > 30 && <span className="truncate">{booking.service.name}</span>}
                    </button>
                  );
                })}
              {isToday && nowMin >= OPEN && nowMin <= CLOSE && (
                <div aria-label="Current time" className="pointer-events-none absolute inset-x-0 border-t border-destructive" style={{ top: rows(nowMin - OPEN) }} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
