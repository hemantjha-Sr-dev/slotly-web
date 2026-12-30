"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { BookingActions } from "@/components/shared/booking-actions";
import { BookingDetails } from "@/components/shared/booking-details";
import { BookingForm, type FormStart } from "@/components/shared/booking-form";
import { SideDrawer } from "@/components/shared/side-drawer";
import { istDate } from "@/lib/booking/time";
import type { BookingOptions } from "@/lib/data/bookings";
import type { CalendarBooking } from "@/lib/data/calendar";
import { bookingStatus } from "@/lib/status";

export type DrawerState = { booking: CalendarBooking } | { form: FormStart } | null;

/** Right drawer: booking details, or the form for a new one. */
export function BookingDrawer({
  state, options, onClose,
}: {
  state: DrawerState;
  options: BookingOptions;
  onClose: () => void;
}) {
  const [movingId, setMovingId] = useState<string>();
  const booking = state && "booking" in state ? state.booking : null;
  const moving = booking !== null && movingId === booking.id;
  const close = () => {
    setMovingId(undefined);
    onClose();
  };
  const title = moving ? "Reschedule" : booking ? "Booking" : "New booking";
  const chat = booking?.customer.conversation;

  return (
    <SideDrawer open={state !== null} title={title} onClose={close}>
      {state && "form" in state && <BookingForm options={options} start={state.form} onDone={close} />}
      {booking && !moving && (
        <div className="flex flex-col gap-4">
          <BookingDetails booking={booking} now={new Date()} customer={booking.customer.name ?? booking.customer.phone} />
          {bookingStatus(booking, new Date()).active && (
            <BookingActions booking={booking} onReschedule={() => setMovingId(booking.id)} onCancelled={close} />
          )}
          {chat ? (
            <Link href={`/inbox?c=${chat.id}`} className={buttonVariants({ variant: "outline" })}>Open chat</Link>
          ) : (
            <p className="text-muted-foreground">No chat with this customer yet.</p>
          )}
        </div>
      )}
      {booking && moving && (
        <BookingForm
          options={options}
          start={{ date: istDate(booking.startAt), booking: { id: booking.id, serviceId: booking.serviceId, staffId: booking.staffId } }}
          onDone={close}
        />
      )}
    </SideDrawer>
  );
}
