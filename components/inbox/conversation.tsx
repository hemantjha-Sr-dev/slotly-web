"use client";

import { ArrowLeft, CalendarDays, SendHorizontal, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { sendOwnerMessage, setHandler } from "@/app/actions/inbox";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { ErrorText } from "@/components/shared/field";
import { MessageList } from "@/components/shared/message-list";
import { useAction } from "@/components/shared/use-action";
import type { Thread } from "@/lib/data/inbox";
import { cn } from "@/lib/utils";

export function Conversation({ thread, onShowBooking }: { thread: Thread; onShowBooking: () => void }) {
  const [draft, setDraft] = useState("");
  const { pending, error, run } = useAction();
  const owner = thread.handler === "OWNER";
  const name = thread.customer.name ?? thread.customer.phone;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b bg-card px-3 py-2.5 max-md:gap-2">
        <Link href="/inbox" aria-label="Back to chats" className={buttonVariants({ variant: "ghost", size: "icon", className: "md:hidden" })}>
          <ArrowLeft />
        </Link>
        <Avatar name={name} className="max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{name}</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("size-1.5 shrink-0 rounded-full", owner ? "bg-amber-600" : "bg-green-600")} />
            <span className="truncate">{owner ? "You're replying" : "AI is replying"}<span className="max-md:hidden"> · {thread.customer.phone}</span></span>
          </p>
        </div>
        <Button variant="outline" size="icon" aria-label="Booking" className="xl:hidden" onClick={onShowBooking}>
          <CalendarDays />
        </Button>
        <Button variant={owner ? "outline" : "default"} disabled={pending} onClick={() => run(() => setHandler(thread.id, owner ? "AI" : "OWNER"))}>
          {owner ? "Hand back to AI" : "Take over"}
        </Button>
      </div>
      <MessageList messages={thread.messages} bookings={thread.bookings} mine="salon" />
      <div className="px-3 pb-3">
        <div className="mx-auto max-w-3xl">
          <ErrorText>{error}</ErrorText>
          {owner ? (
            <form
              className="flex items-center gap-2 rounded-2xl border bg-card p-1.5 pl-4 focus-within:border-primary"
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                run(async () => {
                  await sendOwnerMessage(thread.id, draft);
                  setDraft("");
                });
              }}
            >
              <input
                aria-label="Reply"
                placeholder={`Reply to ${name.split(" ")[0]}…`}
                className="h-9 min-w-0 flex-1 bg-transparent outline-none max-md:h-11 max-md:text-base"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Button type="submit" size="icon-lg" aria-label="Send" disabled={pending || !draft.trim()}>
                <SendHorizontal />
              </Button>
            </form>
          ) : (
            <p className="flex items-center justify-center gap-2 rounded-2xl border border-dashed bg-card px-4 py-3 text-center text-muted-foreground">
              <Sparkles className="size-4 shrink-0 text-primary" />
              AI is handling this chat. Take over to reply yourself.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
