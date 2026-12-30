"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/shared/field";
import { useIsMobile } from "@/components/shared/use-is-mobile";
import { addDays, istDate } from "@/lib/booking/time";
import type { BookingOptions } from "@/lib/data/bookings";
import type { DayData } from "@/lib/data/calendar";
import { formatDateString } from "@/lib/format";
import { BookingDrawer, type DrawerState } from "./booking-drawer";
import { DayGrid } from "./day-grid";

export function CalendarView({ date, today, day, options }: { date: string; today: string; day: DayData; options: BookingOptions }) {
  const [staffId, setStaffId] = useState("");
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const mobile = useIsMobile();
  // Phones show one staff member at a time.
  const selected = staffId || (mobile ? (day.staff[0]?.id ?? "") : "");
  const staff = day.staff.filter((s) => !selected || s.id === selected);
  const arrow = buttonVariants({ variant: "ghost", size: "icon" });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b bg-background p-3 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Select aria-label="Staff" className="max-md:w-full md:w-44 md:justify-self-start" value={selected} onChange={(e) => setStaffId(e.target.value)}>
          {!mobile && <option value="">All staff</option>}
          {day.staff.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </Select>
        <div className="flex items-center gap-1 rounded-lg border bg-card p-0.5 max-md:w-full">
          <Link href={`/calendar?date=${addDays(date, -1)}`} aria-label="Previous day" className={arrow}><ChevronLeft /></Link>
          <Link href="/calendar" className={buttonVariants({ variant: "ghost" })}>Today</Link>
          <span className="min-w-28 flex-1 text-center font-medium">{formatDateString(date)}</span>
          <Link href={`/calendar?date=${addDays(date, 1)}`} aria-label="Next day" className={arrow}><ChevronRight /></Link>
        </div>
        {!day.bookings.length && <span className="text-muted-foreground md:justify-self-end">No bookings</span>}
      </div>
      <div className="relative min-h-0 flex-1">
        <DayGrid
          date={date}
          staff={staff}
          bookings={day.bookings}
          onBlock={(booking) => setDrawer({ booking: booking })}
          onEmpty={(staff, startAt) => setDrawer({ form: { date: istDate(startAt), staffId: staff, startAt: startAt.toISOString() } })}
        />
        <Button
          aria-label="New booking"
          className="absolute right-4 bottom-4 z-30 size-12 rounded-full"
          onClick={() => setDrawer({ form: { date: date < today ? today : date, staffId: staffId || undefined } })}
        >
          <Plus className="size-6" />
        </Button>
      </div>
      <BookingDrawer key={drawer && "form" in drawer ? `${drawer.form.startAt}${drawer.form.staffId}` : "details"} state={drawer} options={options} onClose={() => setDrawer(null)} />
    </div>
  );
}
