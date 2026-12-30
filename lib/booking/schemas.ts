import { z } from "zod";

const id = z.string().min(1);
// An ISO 8601 time with "Z" or an offset such as +05:30, so it is never ambiguous.
const instant = z.iso.datetime({ offset: true }).transform((value) => new Date(value));

export const getSlotsSchema = z.object({
  businessId: id,
  serviceId: id,
  date: z.iso.date(), // IST calendar date
  staffId: id.optional(),
});

export const createBookingSchema = z.object({
  businessId: id,
  serviceId: id,
  customerId: id,
  startAt: instant,
  staffId: id.optional(),
});

export const rescheduleBookingSchema = z.object({
  businessId: id,
  bookingId: id,
  startAt: instant,
  staffId: id.optional(),
});

export const cancelBookingSchema = z.object({ businessId: id, bookingId: id });

export type CreateBookingInput = z.input<typeof createBookingSchema>;
export type RescheduleBookingInput = z.input<typeof rescheduleBookingSchema>;
export type CancelBookingInput = z.input<typeof cancelBookingSchema>;
