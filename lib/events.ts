// Chat events ("Booking created") are stored as messages, so the schema stays unchanged.
export type BookingEvent = "created" | "rescheduled" | "cancelled";

const PATTERN = /^\[booking:(created|rescheduled|cancelled):([^\]]+)\]$/;

export const eventBody = (event: BookingEvent, bookingId: string) =>
  `[booking:${event}:${bookingId}]`;

export function parseEvent(body: string) {
  const match = PATTERN.exec(body);
  return match ? { event: match[1] as BookingEvent, bookingId: match[2] } : null;
}

export const eventLabel: Record<BookingEvent, string> = {
  created: "Booking created",
  rescheduled: "Booking rescheduled",
  cancelled: "Booking cancelled",
};
