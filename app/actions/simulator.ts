"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentBusiness } from "@/lib/business";
import { db } from "@/lib/db";
import { eventBody, type BookingEvent } from "@/lib/events";
import { getAiSettings } from "@/lib/settings";
import { replyTo } from "@/lib/script";
import { QUICK_MESSAGES } from "@/lib/quick-messages";

/** Saves a customer message and, when the AI is in charge, its scripted reply. */
export async function simulateMessage(customerId: string, text: string) {
  const { id: businessId } = await getCurrentBusiness();
  const body = z.string().trim().min(1).max(500).parse(text);
  const customer = await db.customer.findFirst({ where: { id: customerId, businessId } });
  if (!customer) throw new Error("Customer not found");

  const chat = await db.conversation.upsert({
    where: { businessId_customerId: { businessId, customerId } },
    create: { businessId, customerId },
    update: { updatedAt: new Date() },
  });
  const save = (sender: "CUSTOMER" | "AI", content: string) =>
    db.message.create({ data: { businessId, conversationId: chat.id, sender, body: content } });
  await save("CUSTOMER", body);

  const settings = await getAiSettings();
  let booked: { bookingId: string; date: string; type: BookingEvent } | undefined;
  if (chat.handler === "AI") {
    if (!settings.enabled) {
      // Nobody will answer, so flag it for the owner.
      await db.conversation.updateMany({ where: { id: chat.id, businessId }, data: { handler: "OWNER" } });
    } else {
      const script = QUICK_MESSAGES.find((m) => m.text === body)?.intent;
      const reply = await replyTo({ businessId, customerId, intent: script, settings });
      if (reply.event) await save("AI", eventBody(reply.event.type, reply.event.bookingId));
      await save("AI", reply.text);
      if (reply.handover) {
        await db.conversation.updateMany({ where: { id: chat.id, businessId }, data: { handler: "OWNER" } });
      }
      if (reply.event) booked = reply.event;
    }
  }
  revalidatePath("/", "layout");
  return booked;
}
