import { db } from "../db";
import { getSlotsSchema } from "./schemas";
import { addDays, addMinutes, istDate, istToUtc, weekdayOf } from "./time";

const STEP_MIN = 15;
const SEARCH_DAYS = 14;

export type Slot = { staffId: string; startAt: Date; endAt: Date };

export type SlotQuery = {
  businessId: string;
  serviceId: string;
  staffId?: string;
  now: Date;
  /** A booking being moved, which must not block itself. */
  ignoreBookingId?: string;
};

export const findService = (businessId: string, serviceId: string) =>
  db.service.findFirst({ where: { id: serviceId, businessId, active: true } });

export async function findSlots(query: SlotQuery, date: string): Promise<Slot[]> {
  const { businessId, serviceId, staffId, now, ignoreBookingId } = query;
  const service = await findService(businessId, serviceId);
  if (!service) return [];

  const dayStart = istToUtc(date, 0);
  const dayEnd = istToUtc(date, 24 * 60);
  const overlapsDay = { startAt: { lt: dayEnd }, endAt: { gt: dayStart } };

  const staff = await db.staff.findMany({
    where: { businessId, id: staffId, active: true, services: { some: { serviceId } } },
    include: {
      workingHours: { where: { weekday: weekdayOf(date) } },
      timeOff: { where: overlapsDay },
      bookings: {
        where: {
          ...overlapsDay,
          status: { not: "CANCELLED" },
          id: ignoreBookingId ? { not: ignoreBookingId } : undefined,
        },
      },
    },
    orderBy: { id: "asc" },
  });

  const slots: Slot[] = [];
  for (const person of staff) {
    const busy = [...person.timeOff, ...person.bookings];
    for (const hours of person.workingHours) {
      const first = Math.ceil(hours.startMin / STEP_MIN) * STEP_MIN;
      for (let min = first; min + service.durationMin <= hours.endMin; min += STEP_MIN) {
        const startAt = istToUtc(date, min);
        const endAt = addMinutes(startAt, service.durationMin);
        if (startAt <= now) continue;
        if (busy.some((b) => startAt < b.endAt && endAt > b.startAt)) continue;
        slots.push({ staffId: person.id, startAt, endAt });
      }
    }
  }
  return slots.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
}

/** Up to 3 free start times closest to `target`: that day first, then later days. */
export async function nearestSlots(query: SlotQuery, target: Date): Promise<Slot[]> {
  const distance = (slot: Slot) => Math.abs(slot.startAt.getTime() - target.getTime());
  const today = istDate(query.now);
  let date = istDate(target) > today ? istDate(target) : today;
  const found: Slot[] = [];

  for (let day = 0; day < SEARCH_DAYS && found.length < 3; day++, date = addDays(date, 1)) {
    const slots = await findSlots(query, date);
    // One entry per start time, even when several staff are free.
    const unique = [...new Map(slots.map((s) => [s.startAt.getTime(), s])).values()];
    unique.sort((a, b) => distance(a) - distance(b));
    found.push(...unique.slice(0, 3 - found.length));
  }
  return found;
}

/** Free slots on an IST date, one per staff member and start time. */
export async function getSlots(
  businessId: string,
  serviceId: string,
  date: string,
  staffId?: string,
  now = new Date(),
  ignoreBookingId?: string,
): Promise<Slot[]> {
  const input = getSlotsSchema.parse({ businessId, serviceId, date, staffId });
  return findSlots({ ...input, now, ignoreBookingId }, input.date);
}
