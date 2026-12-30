import type { AiSettings } from "./ai-settings";
import { cancelBooking, createBooking, getSlots, rescheduleBooking } from "./booking";
import { addDays, addMinutes, istDate } from "./booking/time";
import { db } from "./db";
import type { BookingEvent } from "./events";
import { formatDateTime, formatPrice, formatTime } from "./format";
import type { Intent } from "./quick-messages";

type Reply = {
  text: string;
  handover?: boolean;
  event?: { type: BookingEvent; bookingId: string; date: string };
};

type Context = { businessId: string; customerId: string; intent?: Intent; settings: AiSettings };

const upcoming = (businessId: string, customerId: string) =>
  db.booking.findFirst({
    where: { businessId, customerId, status: "CONFIRMED", startAt: { gt: new Date() } },
    include: { service: true },
    orderBy: { startAt: "asc" },
  });

/** Scripted stand-in for the AI. Replies are fixed, but the bookings are real. */
export async function replyTo({ businessId, customerId, intent, settings }: Context): Promise<Reply> {
  const friendly = settings.tone === "Friendly";
  const smile = friendly ? " 😊" : "";

  if (intent === "services") {
    const services = await db.service.findMany({ where: { businessId, active: true }, orderBy: { price: "asc" } });
    const list = services.map((s) => `• ${s.name}: ${formatPrice(s.price)}, ${s.durationMin} min`).join("\n");
    return { text: `${settings.greeting}\n\nHamari services:\n${list}\n\nKya book karna hai${smile}` };
  }

  if (intent === "book") {
    const service = await db.service.findFirst({
      where: { businessId, active: true, name: { contains: "haircut", mode: "insensitive" } },
    });
    if (!service) return { text: "Haircut abhi available nahi hai." };
    // Today first, then the next open day.
    let date = istDate(new Date());
    for (let day = 0; day < 14; day++, date = addDays(date, 1)) {
      const [slot] = await getSlots(businessId, service.id, date);
      if (!slot) continue;
      const result = await createBooking({
        businessId, customerId, serviceId: service.id, staffId: slot.staffId, startAt: slot.startAt.toISOString(),
      });
      if (!result.ok) break;
      const note = day === 0 ? "" : "Aaj koi slot khali nahi tha. ";
      return {
        text: `${note}Ho gaya${smile} ${service.name} ${formatDateTime(slot.startAt)} ko book ho gaya hai.`,
        event: { type: "created", bookingId: result.booking.id, date },
      };
    }
    return { text: "Abhi koi slot khali nahi hai. Thodi der mein dobara try karein." };
  }

  if (intent === "later" || intent === "cancel") {
    const booking = await upcoming(businessId, customerId);
    if (!booking) return { text: "Aapki koi aane wali booking nahi mili." };

    if (intent === "cancel") {
      await cancelBooking({ businessId, bookingId: booking.id });
      return {
        text: `Aapki ${booking.service.name} booking (${formatDateTime(booking.startAt)}) cancel kar di hai.`,
        event: { type: "cancelled", bookingId: booking.id, date: istDate(booking.startAt) },
      };
    }

    const startAt = addMinutes(booking.startAt, 60);
    const result = await rescheduleBooking({ businessId, bookingId: booking.id, startAt: startAt.toISOString() });
    if (result.ok) {
      return {
        text: `Theek hai${smile} Ab aapka time ${formatDateTime(startAt)} hai.`,
        event: { type: "rescheduled", bookingId: booking.id, date: istDate(startAt) },
      };
    }
    const options = result.reason === "SLOT_TAKEN" ? result.alternatives : [];
    return {
      text: options.length
        ? `${formatTime(startAt)} khali nahi hai. Yeh times mil sakte hain: ${options.map((s) => formatDateTime(s.startAt)).join("; ")}.`
        : "Maaf kijiye, abhi time badal nahi pa rahe.",
    };
  }

  if (intent === "human" && settings.handover.includes("asks")) {
    return { text: "Ji, main owner ko bata deti hoon. Woh thodi der mein reply karenge.", handover: true };
  }

  return { text: `${settings.greeting} Main booking, time badalne ya cancel karne mein madad kar sakti hoon${smile}` };
}
