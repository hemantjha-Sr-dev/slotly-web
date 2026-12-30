"use client";

import { CalendarPlus, Clock, IndianRupee, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BookingActions } from "@/components/shared/booking-actions";
import { BookingForm, type FormStart } from "@/components/shared/booking-form";
import { EmptyState } from "@/components/shared/empty-state";
import { SideDrawer } from "@/components/shared/side-drawer";
import { istDate } from "@/lib/booking/time";
import type { BookingOptions } from "@/lib/data/bookings";
import type { ThreadBooking } from "@/lib/data/inbox";
import { formatDateTime, formatPrice } from "@/lib/format";
import { bookingStatus } from "@/lib/status";

export function BookingPanel({
  bookings, customerId, options, now,
}: {
  bookings: ThreadBooking[];
  customerId: string;
  options: BookingOptions;
  now: Date;
}) {
  const [form, setForm] = useState<FormStart>();
  // Bookings arrive newest first: the next upcoming one, else the latest.
  const current = bookings.findLast((b) => bookingStatus(b, now).active) ?? bookings[0];
  const past = bookings.filter((b) => b.id !== current?.id && b.status === "CONFIRMED" && b.endAt <= now);
  const status = current && bookingStatus(current, now);
  const newBooking = (
    <Button variant="outline" onClick={() => setForm({ date: istDate(new Date()), customerId })}>
      <CalendarPlus /> New booking
    </Button>
  );

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      {!current || !status ? (
        <EmptyState icon={<CalendarPlus className="size-5" />} title="No booking yet" hint="Bookings for this customer show up here.">
          {newBooking}
        </EmptyState>
      ) : (
        <>
          <section className="rounded-lg border">
            <div className="flex items-start justify-between gap-2 border-b p-3">
              <h2 className="text-base font-semibold">{current.service.name}</h2>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.tint}`}>{status.label}</span>
            </div>
            <ul className="flex flex-col gap-2.5 p-3 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground">
              <li className="flex items-center gap-2.5"><Clock aria-label="Time" />{formatDateTime(current.startAt)} · {current.service.durationMin} min</li>
              <li className="flex items-center gap-2.5"><User aria-label="Staff" />{current.staff.name}</li>
              <li className="flex items-center gap-2.5"><IndianRupee aria-label="Price" />{formatPrice(current.service.price)}</li>
            </ul>
            {status.active && (
              <div className="border-t p-3">
                <BookingActions
                  booking={current}
                  onReschedule={() => setForm({ date: istDate(current.startAt), booking: { id: current.id, serviceId: current.serviceId, staffId: current.staffId } })}
                />
              </div>
            )}
          </section>
          {!status.active && newBooking}
          <section>
            <h2 className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Past visits</h2>
            {past.length ? (
              <ul className="ml-1 flex flex-col gap-4 border-l pl-4">
                {past.map((b) => (
                  <li key={b.id} className="relative">
                    <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-card bg-primary" />
                    <p className="font-medium">{b.service.name}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(b.startAt)} · {b.staff.name}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">None yet.</p>
            )}
          </section>
        </>
      )}
      <SideDrawer open={form !== undefined} title={form?.booking ? "Reschedule" : "New booking"} onClose={() => setForm(undefined)}>
        {form && <BookingForm options={options} start={form} onDone={() => setForm(undefined)} />}
      </SideDrawer>
    </div>
  );
}
