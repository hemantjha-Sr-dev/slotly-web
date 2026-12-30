"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { cancelBooking, createBooking, getSlots, rescheduleBooking } from "@/lib/booking";
import { getCurrentBusiness } from "@/lib/business";
import { db } from "@/lib/db";
import { eventBody, type BookingEvent } from "@/lib/events";

export type SlotOption = { staffId: string; startAt: Date };
export type ActionResult =
  | { ok: true; bookingId: string }
  | { ok: false; message: string; alternatives?: SlotOption[] };

const failure = (result: { reason: "NOT_FOUND" } | { reason: "SLOT_TAKEN"; alternatives: SlotOption[] }) =>
  result.reason === "SLOT_TAKEN"
    ? { ok: false as const, message: "That time was just taken. Nearest free times:", alternatives: result.alternatives }
    : { ok: false as const, message: "This booking is no longer available." };

/** Puts an inline event in the customer's chat, if they have one. */
async function logEvent(businessId: string, customerId: string, event: BookingEvent, bookingId: string) {
  const chat = await db.conversation.findFirst({ where: { businessId, customerId } });
  if (!chat) return;
  await db.message.create({
    data: { businessId, conversationId: chat.id, sender: "OWNER", body: eventBody(event, bookingId) },
  });
}

export async function fetchSlots(input: {
  serviceId: string;
  date: string;
  staffId?: string;
  bookingId?: string;
}): Promise<SlotOption[]> {
  const { id } = await getCurrentBusiness();
  const slots = await getSlots(id, input.serviceId, input.date, input.staffId, new Date(), input.bookingId);
  return slots.map(({ staffId, startAt }) => ({ staffId, startAt }));
}

const newCustomer = z.object({
  name: z.string().trim().min(1, "Enter the customer's name"),
  phone: z.string().trim().regex(/^\+[1-9]\d{7,14}$/, "Enter the phone number with country code, e.g. +919876543210"),
});

export async function bookAppointment(input: {
  serviceId: string;
  staffId?: string;
  startAt: string;
  customerId?: string;
  customer?: { name: string; phone: string };
}): Promise<ActionResult> {
  const { id: businessId } = await getCurrentBusiness();
  let customerId = input.customerId;
  if (!customerId) {
    const parsed = newCustomer.safeParse(input.customer);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
    const customer = await db.customer.upsert({
      where: { businessId_phone: { businessId, phone: parsed.data.phone } },
      create: { businessId, ...parsed.data },
      update: {},
    });
    customerId = customer.id;
  }
  const { serviceId, staffId, startAt } = input;
  const result = await createBooking({ businessId, serviceId, staffId, startAt, customerId });
  if (!result.ok) return failure(result);
  await logEvent(businessId, customerId, "created", result.booking.id);
  revalidatePath("/", "layout");
  return { ok: true, bookingId: result.booking.id };
}

export async function moveAppointment(input: {
  bookingId: string;
  staffId?: string;
  startAt: string;
}): Promise<ActionResult> {
  const { id: businessId } = await getCurrentBusiness();
  const result = await rescheduleBooking({ businessId, ...input });
  if (!result.ok) return failure(result);
  await logEvent(businessId, result.booking.customerId, "rescheduled", result.booking.id);
  revalidatePath("/", "layout");
  return { ok: true, bookingId: result.booking.id };
}

export async function cancelAppointment(bookingId: string): Promise<ActionResult> {
  const { id: businessId } = await getCurrentBusiness();
  const result = await cancelBooking({ businessId, bookingId });
  if (!result.ok) return failure(result);
  await logEvent(businessId, result.booking.customerId, "cancelled", bookingId);
  revalidatePath("/", "layout");
  return { ok: true, bookingId };
}
