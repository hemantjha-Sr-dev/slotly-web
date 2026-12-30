"use client";

import { CalendarCheck, CalendarClock, CalendarX, Sparkles } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import { istDate } from "@/lib/booking/time";
import { eventLabel, parseEvent, type BookingEvent } from "@/lib/events";
import { formatDateTime, formatDay, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type Message = { id: string; sender: "CUSTOMER" | "AI" | "OWNER"; body: string; createdAt: Date };
type BookingRef = { id: string; startAt: Date; service: { name: string } };

const EVENT_ICONS: Record<BookingEvent, typeof CalendarCheck> = {
  created: CalendarCheck,
  rescheduled: CalendarClock,
  cancelled: CalendarX,
};

/** Chat bubbles with day separators and inline booking events. `mine` is the side shown on the right. */
export function MessageList({
  messages, bookings, mine,
}: {
  messages: Message[];
  bookings: BookingRef[];
  mine: "salon" | "customer";
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [messages.length]);

  return (
    <div ref={box} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-1 p-4">
        {messages.map((message, i) => {
          const previous = messages[i - 1];
          const next = messages[i + 1];
          const newDay = !previous || istDate(previous.createdAt) !== istDate(message.createdAt);
          const separator = newDay && (
            <p className="my-2 flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              {istDate(message.createdAt) === istDate(new Date()) ? "Today" : formatDay(message.createdAt)}
            </p>
          );

          const event = parseEvent(message.body);
          if (event) {
            const booking = bookings.find((b) => b.id === event.bookingId);
            const Icon = EVENT_ICONS[event.event];
            return (
              <Fragment key={message.id}>
                {separator}
                <p className="my-2 flex items-center gap-2 self-center rounded-full border bg-card px-3 py-1.5 text-xs">
                  <Icon className={cn("size-3.5 shrink-0", event.event === "cancelled" ? "text-destructive" : "text-primary")} />
                  <span className="font-medium">{eventLabel[event.event]}</span>
                  {booking && <span className="text-muted-foreground">{booking.service.name} · {formatDateTime(booking.startAt)}</span>}
                </p>
              </Fragment>
            );
          }

          const fromCustomer = message.sender === "CUSTOMER";
          const right = fromCustomer === (mine === "customer");
          // Name and time sit under the last bubble of a run from one sender.
          const last = !next || next.sender !== message.sender || parseEvent(next.body) !== null;
          return (
            <Fragment key={message.id}>
              {separator}
              <div className={cn("flex max-w-[78%] flex-col gap-1", right ? "items-end self-end" : "items-start self-start", last && "mb-2")}>
                <p
                  className={cn(
                    "rounded-2xl border px-3.5 py-2 leading-relaxed break-words whitespace-pre-wrap",
                    right ? "rounded-br-sm" : "rounded-bl-sm",
                    fromCustomer && "bg-card",
                    message.sender === "AI" && "border-primary/15 bg-primary/10",
                    message.sender === "OWNER" && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {message.body}
                </p>
                {last && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {message.sender === "AI" && <><Sparkles className="size-3 text-primary" /> AI ·</>}
                    {message.sender === "OWNER" && "Owner ·"}
                    <span>{formatTime(message.createdAt)}</span>
                  </span>
                )}
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
