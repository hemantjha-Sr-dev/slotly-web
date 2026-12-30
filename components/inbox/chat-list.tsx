"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/shared/avatar";
import { EmptyState } from "@/components/shared/empty-state";
import type { Chat } from "@/lib/data/inbox";
import { eventLabel, parseEvent } from "@/lib/events";
import { formatWhen } from "@/lib/format";
import { cn } from "@/lib/utils";

const FILTERS = [
  { name: "All", match: () => true },
  { name: "Needs you", match: (c: Chat) => c.needsYou },
  { name: "Booked", match: (c: Chat) => c.booked },
];

function preview(chat: Chat) {
  const event = parseEvent(chat.lastMessage);
  if (event) return eventLabel[event.event];
  const who = chat.lastSender === "AI" ? "AI: " : chat.lastSender === "OWNER" ? "You: " : "";
  return who + chat.lastMessage;
}

export function ChatList({ chats, selectedId, now }: { chats: Chat[]; selectedId?: string; now: Date }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const shown = chats
    .filter(FILTERS.find((f) => f.name === filter)!.match)
    .filter((c) => c.name.toLowerCase().includes(query) || c.phone.includes(query))
    // "Needs you" stays pinned on top; the rest keep newest first.
    .sort((a, b) => Number(b.needsYou) - Number(a.needsYou));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-2 border-b p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Search chats" placeholder="Search name or phone" className="h-9 bg-muted pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-0.5 rounded-lg bg-muted p-0.5">
          {FILTERS.map(({ name, match }) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent py-1 whitespace-nowrap text-muted-foreground max-md:min-h-11",
                filter === name && "border-border bg-card font-medium text-foreground",
              )}
            >
              {name}
              <span className={cn("text-xs", filter === name ? "text-primary" : "text-muted-foreground")}>{chats.filter(match).length}</span>
            </button>
          ))}
        </div>
      </div>
      {!shown.length ? (
        <EmptyState icon={<Search className="size-5" />} title="No chats" hint={chats.length ? "Nothing matches this filter." : "Try the Simulator to start one."} />
      ) : (
        <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5">
          {shown.map((chat) => (
            <li key={chat.id}>
              <Link
                href={`/inbox?c=${chat.id}`}
                aria-current={chat.id === selectedId ? "page" : undefined}
                className={cn("flex gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted", chat.id === selectedId && "md:bg-primary/10 md:hover:bg-primary/10")}
              >
                <Avatar name={chat.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-2">
                    <span className="truncate font-semibold">{chat.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatWhen(chat.lastAt, now)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">{preview(chat)}</span>
                    {chat.needsYou && (
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 text-xs font-medium text-amber-900">
                        <span className="size-1.5 rounded-full bg-amber-600" /> Needs you
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
