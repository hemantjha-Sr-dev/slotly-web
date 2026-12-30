import { db } from "../db";
import { bookingInclude } from "./bookings";

export async function getChats(businessId: string, now: Date) {
  const chats = await db.conversation.findMany({
    where: { businessId },
    include: {
      customer: {
        select: {
          name: true,
          phone: true,
          bookings: {
            where: { businessId, status: "CONFIRMED", endAt: { gt: now } },
            select: { id: true },
            take: 1,
          },
        },
      },
      messages: { where: { businessId }, orderBy: { createdAt: "desc" }, take: 2 },
    },
    orderBy: { updatedAt: "desc" },
  });
  return chats.map(({ customer, messages, ...chat }) => ({
    id: chat.id,
    name: customer.name ?? customer.phone,
    needsYou: chat.handler === "OWNER",
    booked: customer.bookings.length > 0,
    phone: customer.phone,
    lastMessage: messages[0]?.body ?? "",
    lastSender: messages[0]?.sender,
    lastAt: messages[0]?.createdAt ?? chat.createdAt,
  }));
}

export async function getThread(businessId: string, conversationId: string) {
  const conversation = await db.conversation.findFirst({
    where: { id: conversationId, businessId },
    include: {
      customer: true,
      messages: { where: { businessId }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!conversation) return null;
  const bookings = await db.booking.findMany({
    where: { businessId, customerId: conversation.customerId },
    include: bookingInclude,
    orderBy: { startAt: "desc" },
  });
  return { ...conversation, bookings };
}

export async function getCustomerThread(businessId: string, customerId: string) {
  const chat = await db.conversation.findFirst({ where: { businessId, customerId }, select: { id: true } });
  return chat ? getThread(businessId, chat.id) : null;
}

export type Chat = Awaited<ReturnType<typeof getChats>>[number];
export type Thread = NonNullable<Awaited<ReturnType<typeof getThread>>>;
export type ThreadBooking = Thread["bookings"][number];
