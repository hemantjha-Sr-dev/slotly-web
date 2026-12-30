import "dotenv/config";
import { createBooking } from "../lib/booking";
import { addDays, istDate, istToUtc } from "../lib/booking/time";
import { db } from "../lib/db";
import { eventBody } from "../lib/events";
import * as mock from "./seed-data";

// Upserts only, so it is safe to run again and never deletes anything.
async function main() {
  const businessId = mock.business.id;
  await db.business.upsert({
    where: { id: businessId },
    create: mock.business,
    update: mock.business,
  });

  for (const service of mock.services) {
    const data = { ...service, businessId };
    await db.service.upsert({ where: { id: service.id }, create: data, update: data });
  }

  for (const { serviceIds, ...person } of mock.staff) {
    const data = { ...person, businessId };
    await db.staff.upsert({ where: { id: person.id }, create: data, update: data });

    await db.staffService.createMany({
      data: serviceIds.map((serviceId) => ({ businessId, staffId: person.id, serviceId })),
      skipDuplicates: true,
    });

    for (const weekday of mock.workingWeekdays) {
      const hours = { businessId, staffId: person.id, weekday, ...mock.workingHours };
      await db.workingHours.upsert({
        where: { staffId_weekday: { staffId: person.id, weekday } },
        create: hours,
        update: hours,
      });
    }
  }

  for (const customer of mock.customers) {
    const data = { ...customer, businessId };
    await db.customer.upsert({ where: { id: customer.id }, create: data, update: data });
  }
  await seedDemoActivity(businessId);
  console.log("Seeded", mock.business.name);
}

// Sample bookings and chats, only for a salon that has none yet.
async function seedDemoActivity(businessId: string) {
  if (await db.booking.count({ where: { businessId } })) return;
  const today = istDate(new Date());
  const book = async (daysAgo: number, time: number, staffId: string, serviceId: string, customerId: string) => {
    const date = addDays(today, -daysAgo);
    const result = await createBooking(
      { businessId, staffId, serviceId, customerId, startAt: istToUtc(date, time).toISOString() },
      istToUtc(date, 0),
    );
    return result.ok ? result.booking.id : undefined;
  };

  await book(14, 11 * 60, "stf_priya", "svc_haircut", "cus_aarti");
  await book(7, 15 * 60, "stf_neha", "svc_facial", "cus_aarti");
  const aarti = await book(0, 18 * 60 + 30, "stf_priya", "svc_haircut", "cus_aarti");
  await book(0, 11 * 60, "stf_imran", "svc_colour", "cus_rohit");
  await book(0, 14 * 60, "stf_neha", "svc_manicure", "cus_meera");
  await book(0, 14 * 60 + 45, "stf_neha", "svc_threading", "cus_pooja");

  const chat = async (customerId: string, handler: "AI" | "OWNER", lines: ["CUSTOMER" | "AI", string][]) => {
    if (await db.conversation.count({ where: { businessId, customerId } })) return;
    const start = Date.now() - lines.length * 60_000;
    await db.conversation.create({
      data: { businessId, customerId, handler },
    }).then(({ id }) =>
      db.message.createMany({
        data: lines.map(([sender, body], i) => ({
          businessId, conversationId: id, sender, body, createdAt: new Date(start + i * 60_000),
        })),
      }),
    );
  };
  await chat("cus_aarti", "AI", [
    ["CUSTOMER", "Hi, aaj shaam ko haircut ho sakta hai?"],
    ["AI", "Ji bilkul! Priya ke saath 6:30 pm khali hai. Book kar doon?"],
    ["CUSTOMER", "Haan kar do"],
    ...(aarti ? [["AI", eventBody("created", aarti)] as ["AI", string]] : []),
    ["AI", "Ho gaya! Aaj 6:30 pm, Priya ke saath."],
  ]);
  await chat("cus_sana", "OWNER", [
    ["CUSTOMER", "पिछली बार का हेयर कलर जल्दी उतर गया। मालिक से बात करनी है।"],
    ["AI", "जी, मैं ओनर को बता देती हूँ। वो थोड़ी देर में जवाब देंगे।"],
  ]);
}

main().finally(() => db.$disconnect());
