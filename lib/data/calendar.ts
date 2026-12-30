import { istToUtc, weekdayOf } from "../booking/time";
import { db } from "../db";
import { aiBookedIds, bookingInclude } from "./bookings";

export async function getDay(businessId: string, date: string) {
  const range = { startAt: { lt: istToUtc(date, 24 * 60) }, endAt: { gt: istToUtc(date, 0) } };
  const [staff, bookings, aiIds, services] = await Promise.all([
    db.staff.findMany({
      where: { businessId, active: true },
      include: {
        workingHours: { where: { businessId, weekday: weekdayOf(date) } },
        timeOff: { where: { businessId, ...range } },
      },
      orderBy: { name: "asc" },
    }),
    db.booking.findMany({
      where: { businessId, ...range, status: "CONFIRMED" },
      include: bookingInclude,
      orderBy: { startAt: "asc" },
    }),
    aiBookedIds(businessId),
    db.service.findMany({ where: { businessId }, select: { id: true }, orderBy: { id: "asc" } }),
  ]);
  const colors = new Map(services.map((s, i) => [s.id, (i % 6) + 1]));
  return { staff, bookings: bookings.map((b) => ({ ...b, byAi: aiIds.has(b.id), color: colors.get(b.serviceId) ?? 1 })) };
}

export type DayData = Awaited<ReturnType<typeof getDay>>;
export type CalendarBooking = DayData["bookings"][number];
