import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { cancelBooking, createBooking, getSlots, istToUtc, rescheduleBooking } from "../lib/booking";
import { db } from "../lib/db";

// A throwaway salon per run, removed afterwards. One stylist, 10:00 to 18:00.
const run = randomUUID().slice(0, 8);
const businessId = `test_${run}`;
const staffId = `staff_${run}`;
const serviceId = `service_${run}`; // 60 minutes
const customerId = `customer_${run}`;

const date = "2027-01-05";
const now = istToUtc("2027-01-04", 12 * 60);
const at = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return istToUtc(date, hour * 60 + minute);
};
const book = (time: string) =>
  createBooking({ businessId, serviceId, customerId, staffId, startAt: at(time).toISOString() }, now);
const starts = async (on = date, asOf = now) =>
  (await getSlots(businessId, serviceId, on, staffId, asOf)).map((s) => s.startAt.getTime());

beforeAll(async () => {
  await db.business.create({ data: { id: businessId, name: "Test salon" } });
  await db.staff.create({ data: { id: staffId, businessId, name: "Test stylist" } });
  await db.service.create({
    data: { id: serviceId, businessId, name: "Facial", durationMin: 60, price: 900 },
  });
  await db.staffService.create({ data: { businessId, staffId, serviceId } });
  await db.workingHours.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      businessId, staffId, weekday, startMin: 10 * 60, endMin: 18 * 60,
    })),
  });
  await db.customer.create({ data: { id: customerId, businessId, phone: "+910000000000" } });
});

afterEach(async () => {
  await db.booking.deleteMany({ where: { businessId } });
  await db.timeOff.deleteMany({ where: { businessId } });
});

afterAll(async () => {
  await db.business.deleteMany({ where: { id: businessId } });
  await db.$disconnect();
});

describe("getSlots", () => {
  it("offers only slots where the service finishes before closing", async () => {
    const slots = await starts();
    expect(slots[0]).toBe(at("10:00").getTime());
    expect(slots[1]).toBe(at("10:15").getTime());
    expect(slots.at(-1)).toBe(at("17:00").getTime());
    expect(await book("17:15")).toMatchObject({ ok: false, reason: "SLOT_TAKEN" });
  });

  it("skips time off", async () => {
    await db.timeOff.create({
      data: { businessId, staffId, startAt: at("12:00"), endAt: at("14:00") },
    });
    const slots = await starts();
    expect(slots).toContain(at("11:00").getTime());
    expect(slots).not.toContain(at("11:15").getTime());
    expect(slots).not.toContain(at("13:45").getTime());
    expect(slots).toContain(at("14:00").getTime());
  });

  it("skips past times", async () => {
    const slots = await starts(date, at("13:05"));
    expect(slots[0]).toBe(at("13:15").getTime());
    expect(await starts("2027-01-03")).toEqual([]);
  });
});

describe("bookings", () => {
  it("returns SLOT_TAKEN with the 3 nearest free slots", async () => {
    await book("12:00");
    const result = await book("12:00");
    expect(result).toMatchObject({ ok: false, reason: "SLOT_TAKEN" });
    if (result.ok || result.reason !== "SLOT_TAKEN") return;
    const times = result.alternatives.map((s) => s.startAt.getTime()).sort();
    // 11:00 and 13:00 are closest; 10:45 and 13:15 tie for third.
    expect(times).toContain(at("11:00").getTime());
    expect(times).toContain(at("13:00").getTime());
    expect(times).toHaveLength(3);
  });

  it("frees the slot when a booking is cancelled", async () => {
    const first = await book("15:00");
    if (!first.ok) throw new Error(first.reason);
    expect(await starts()).not.toContain(at("15:00").getTime());

    await cancelBooking({ businessId, bookingId: first.booking.id });
    expect(await starts()).toContain(at("15:00").getTime());
    expect((await book("15:00")).ok).toBe(true);
  });

  it("reschedules into a time that overlaps the booking itself", async () => {
    const first = await book("10:00");
    if (!first.ok) throw new Error(first.reason);
    const moved = await rescheduleBooking(
      { businessId, bookingId: first.booking.id, startAt: at("10:30").toISOString() },
      now,
    );
    expect(moved).toMatchObject({ ok: true, booking: { startAt: at("10:30") } });
  });

  it("lets exactly one of two simultaneous bookings succeed", async () => {
    for (const time of ["10:00", "11:00", "12:00", "13:00", "14:00"]) {
      const results = await Promise.all([book(time), book(time)]);
      expect(results.filter((r) => r.ok)).toHaveLength(1);
      expect(results.find((r) => !r.ok)).toMatchObject({ reason: "SLOT_TAKEN" });
    }
  });

  it("has a database constraint that rejects an overlap on its own", async () => {
    await book("16:00");
    const overlap = { businessId, staffId, serviceId, customerId, startAt: at("16:30"), endAt: at("17:30") };
    await expect(db.booking.create({ data: overlap })).rejects.toThrow();
    await db.booking.create({ data: { ...overlap, status: "CANCELLED" } });
  });
});
