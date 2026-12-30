import { connection } from "next/server";
import { Suspense } from "react";
import { InboxView } from "@/components/inbox/inbox-view";
import { Loading } from "@/components/shared/loading";
import { getCurrentBusiness } from "@/lib/business";
import { getBookingOptions } from "@/lib/data/bookings";
import { getChats, getThread } from "@/lib/data/inbox";

type Props = { searchParams: Promise<{ c?: string }> };

async function Inbox({ searchParams }: Props) {
  await connection();
  const [{ c }, { id }] = await Promise.all([searchParams, getCurrentBusiness()]);
  const now = new Date();
  const [chats, options] = await Promise.all([getChats(id, now), getBookingOptions(id)]);
  const selected = c ?? (chats.find((chat) => chat.needsYou) ?? chats[0])?.id;
  const thread = selected ? await getThread(id, selected) : null;
  return <InboxView chats={chats} thread={thread} opened={Boolean(c && thread)} options={options} now={now} />;
}

export default function InboxPage(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Inbox {...props} />
    </Suspense>
  );
}
