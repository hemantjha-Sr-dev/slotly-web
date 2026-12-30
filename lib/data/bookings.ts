import { db } from "../db";
import { parseEvent } from "../events";

/** Bookings the AI created, read from the chat events. */
export async function aiBookedIds(businessId: string) {
  const events = await db.message.findMany({
    where: { businessId, sender: "AI", body: { startsWith: "[booking:created:" } },
    select: { body: true },
  });
  return new Set(events.map((m) => parseEvent(m.body)?.bookingId));
}

export const bookingInclude = {
  service: { select: { name: true, price: true, durationMin: true } },
  staff: { select: { name: true } },
  customer: { select: { name: true, phone: true, conversation: { select: { id: true } } } },
} as const;

export async function getBookingOptions(businessId: string) {
  const [services, staff, customers] = await Promise.all([
    db.service.findMany({ where: { businessId, active: true }, orderBy: { name: "asc" } }),
    db.staff.findMany({
      where: { businessId, active: true },
      include: { services: { select: { serviceId: true } } },
      orderBy: { name: "asc" },
    }),
    db.customer.findMany({ where: { businessId }, orderBy: { name: "asc" } }),
  ]);
  return { services, staff, customers };
}

export type BookingOptions = Awaited<ReturnType<typeof getBookingOptions>>;
