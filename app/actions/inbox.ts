"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentBusiness } from "@/lib/business";
import { db } from "@/lib/db";

export async function setHandler(conversationId: string, handler: "AI" | "OWNER") {
  const { id: businessId } = await getCurrentBusiness();
  await db.conversation.updateMany({
    where: { id: z.string().parse(conversationId), businessId },
    data: { handler: z.enum(["AI", "OWNER"]).parse(handler) },
  });
  revalidatePath("/", "layout");
}

export async function sendOwnerMessage(conversationId: string, text: string) {
  const { id: businessId } = await getCurrentBusiness();
  const body = z.string().trim().min(1).max(1000).parse(text);
  const chat = await db.conversation.findFirst({ where: { id: conversationId, businessId } });
  if (!chat) throw new Error("Chat not found");
  await db.$transaction([
    db.message.create({ data: { businessId, conversationId: chat.id, sender: "OWNER", body } }),
    db.conversation.updateMany({ where: { id: chat.id, businessId }, data: { updatedAt: new Date() } }),
  ]);
  revalidatePath("/", "layout");
}
