"use client";

import { ArrowLeft, MessagesSquare } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import type { BookingOptions } from "@/lib/data/bookings";
import type { Chat, Thread } from "@/lib/data/inbox";
import { cn } from "@/lib/utils";
import { BookingPanel } from "./booking-panel";
import { ChatList } from "./chat-list";
import { Conversation } from "./conversation";

/**
 * Three panels on wide screens. Below 1280px the booking panel opens on demand,
 * and below 768px only one panel shows at a time.
 */
export function InboxView({
  chats, thread, opened, options, now,
}: {
  chats: Chat[];
  thread: Thread | null;
  /** True when the chat was picked, not just defaulted to. */
  opened: boolean;
  options: BookingOptions;
  now: Date;
}) {
  const [detailsFor, setDetailsFor] = useState<string>();
  const details = thread !== null && detailsFor === thread.id;

  return (
    <div className="flex h-full min-h-0">
      <div className={cn("w-full shrink-0 border-r bg-card md:w-[320px]", opened && "max-md:hidden")}>
        <ChatList chats={chats} selectedId={thread?.id} now={now} />
      </div>
      <div className={cn("min-w-0 flex-1 bg-background", !opened && "max-md:hidden", details && "max-xl:hidden")}>
        {thread ? (
          <Conversation key={thread.id} thread={thread} onShowBooking={() => setDetailsFor(thread.id)} />
        ) : (
          <EmptyState icon={<MessagesSquare className="size-5" />} title="No conversation selected" />
        )}
      </div>
      {thread && (
        <aside className={cn("flex min-h-0 flex-col border-l bg-card xl:w-[300px] xl:shrink-0", details ? "min-w-0 flex-1 xl:flex-none" : "max-xl:hidden")}>
          <Button variant="ghost" className="self-start xl:hidden" onClick={() => setDetailsFor(undefined)}>
            <ArrowLeft /> Chat
          </Button>
          <div className="min-h-0 flex-1">
            <BookingPanel key={thread.id} bookings={thread.bookings} customerId={thread.customerId} options={options} now={now} />
          </div>
        </aside>
      )}
    </div>
  );
}
