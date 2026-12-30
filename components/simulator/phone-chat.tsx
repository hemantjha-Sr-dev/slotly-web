"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorText, Select } from "@/components/shared/field";
import { MessageList } from "@/components/shared/message-list";
import type { BookingOptions } from "@/lib/data/bookings";
import type { Thread } from "@/lib/data/inbox";
import { QUICK_MESSAGES } from "@/lib/quick-messages";

/** The customer's side of the chat, framed like a phone. */
export function PhoneChat({
  customers, customerId, thread, aiEnabled, pending, error, onCustomer, onSend,
}: {
  customers: BookingOptions["customers"];
  customerId: string;
  thread: Thread | null;
  aiEnabled: boolean;
  pending: boolean;
  error: string;
  onCustomer: (id: string) => void;
  onSend: (text: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const note = !aiEnabled ? "AI is off. The owner has to reply." : thread?.handler === "OWNER" ? "The owner has taken over this chat." : "";

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background md:rounded-lg md:border md:border-foreground/20">
      <label className="flex items-center gap-2 border-b bg-card px-3 py-2">
        <span className="text-muted-foreground">Chatting as</span>
        <Select className="flex-1" value={customerId} onChange={(e) => onCustomer(e.target.value)}>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name ?? c.phone}</option>
          ))}
        </Select>
      </label>
      {thread?.messages.length ? (
        <MessageList messages={thread.messages} bookings={thread.bookings} mine="customer" />
      ) : (
        <div className="min-h-0 flex-1">
          <EmptyState title="No messages yet" hint="Send a quick message below to start." />
        </div>
      )}
      <div className="flex flex-col gap-2 border-t bg-card p-2">
        {pending && <p role="status" className="animate-pulse text-muted-foreground">Sending…</p>}
        {note && <p className="text-muted-foreground">{note}</p>}
        <ErrorText>{error}</ErrorText>
        <div className="flex gap-1.5 overflow-x-auto md:flex-wrap">
          {QUICK_MESSAGES.map((m) => (
            <Button key={m.intent} variant="outline" size="sm" className="shrink-0" disabled={pending} onClick={() => onSend(m.text)}>
              {m.text}
            </Button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim() || pending) return;
            onSend(draft);
            setDraft("");
          }}
        >
          <Input aria-label="Message" placeholder="Message" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <Button type="submit" disabled={pending || !draft.trim()}>Send</Button>
        </form>
      </div>
    </div>
  );
}
