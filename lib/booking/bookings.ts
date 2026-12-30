import { db } from "../db";
import type { Booking } from "../generated/prisma/client";
import {
  cancelBookingSchema,
  createBookingSchema,
  rescheduleBookingSchema,
  type CancelBookingInput,
  type CreateBookingInput,
  type RescheduleBookingInput,
} from "./schemas";
import { findService, findSlots, nearestSlots, type Slot, type SlotQuery } from "./slots";
import { istDate } from "./time";

type NotFound = { ok: false; reason: "NOT_FOUND" };
type SlotTaken = { ok: false; reason: "SLOT_TAKEN"; alternatives: Slot[] };
export type BookingResult = { ok: true; booking: Booking } | NotFound | SlotTaken;

const notFound: NotFound = { ok: false, reason: "NOT_FOUND" };

// 23P01: the no-overlap constraint. 40P01: two racing inserts can deadlock on it.
function errorHas(error: unknown, code: "23P01" | "40P01") {
  const { message, meta, cause } = (error ?? {}) as Record<string, unknown>;
  return `${message} ${JSON.stringify([meta, cause])}`.includes(code);
}

/**
 * Writes the booking into the first free staff slot at `startAt`. The database
 * constraint has the final say, so a slot lost to a race moves on to the next.
 */
async function claimSlot(
  query: SlotQuery,
  startAt: Date,
  write: (slot: Slot) => Promise<Booking | null>,
): Promise<BookingResult> {
  const slots = await findSlots(query, istDate(startAt));

  for (const slot of slots.filter((s) => s.startAt.getTime() === startAt.getTime())) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const booking = await write(slot);
        return booking ? { ok: true, booking } : notFound;
      } catch (error) {
        if (errorHas(error, "23P01")) break;
        if (!errorHas(error, "40P01") || attempt === 2) throw error;
      }
    }
  }
  return { ok: false, reason: "SLOT_TAKEN", alternatives: await nearestSlots(query, startAt) };
}

/** Books `startAt`. Without `staffId`, any free staff member who does the service. */
export async function createBooking(
  input: CreateBookingInput,
  now = new Date(),
): Promise<BookingResult> {
  const { businessId, serviceId, customerId, staffId, startAt } = createBookingSchema.parse(input);
  const [service, customer] = await Promise.all([
    findService(businessId, serviceId),
    db.customer.findFirst({ where: { id: customerId, businessId } }),
  ]);
  if (!service || !customer) return notFound;

  return claimSlot({ businessId, serviceId, staffId, now }, startAt, (slot) =>
    db.booking.create({ data: { ...slot, businessId, serviceId, customerId } }),
  );
}

/** Moves a confirmed booking. Keeps the same staff member unless `staffId` is given. */
export async function rescheduleBooking(
  input: RescheduleBookingInput,
  now = new Date(),
): Promise<BookingResult> {
  const { businessId, bookingId, staffId, startAt } = rescheduleBookingSchema.parse(input);
  const current = await db.booking.findFirst({
    where: { id: bookingId, businessId, status: "CONFIRMED" },
  });
  if (!current || !(await findService(businessId, current.serviceId))) return notFound;

  const query = {
    businessId,
    serviceId: current.serviceId,
    staffId: staffId ?? current.staffId,
    now,
    ignoreBookingId: current.id,
  };
  return claimSlot(query, startAt, async (slot) => {
    // Matches nothing if the booking was cancelled in the meantime.
    const [booking] = await db.booking.updateManyAndReturn({
      where: { id: current.id, businessId, status: "CONFIRMED" },
      data: slot,
    });
    return booking ?? null;
  });
}

export async function cancelBooking(
  input: CancelBookingInput,
): Promise<{ ok: true; booking: Booking } | NotFound> {
  const { businessId, bookingId } = cancelBookingSchema.parse(input);
  const [booking] = await db.booking.updateManyAndReturn({
    where: { id: bookingId, businessId, status: "CONFIRMED" },
    data: { status: "CANCELLED" },
  });
  return booking ? { ok: true, booking } : notFound;
}
