"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { simulateMessage } from "@/app/actions/simulator";
import { BookingDrawer, type DrawerState } from "@/components/calendar/booking-drawer";
import { DayGrid } from "@/components/calendar/day-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { Select } from "@/components/shared/field";
import { useAction } from "@/components/shared/use-action";
import { useIsMobile } from "@/components/shared/use-is-mobile";
import { istDate } from "@/lib/booking/time";
import type { BookingOptions } from "@/lib/data/bookings";
import type { DayData } from "@/lib/data/calendar";
import type { Thread } from "@/lib/data/inbox";
import { formatDateString } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PhoneChat } from "./phone-chat";

export function SimulatorView({
  date, today, day, options, customerId, thread, aiEnabled,
}: {
  date: string;
  today: string;
  day: DayData;
  options: BookingOptions;
  customerId?: string;
  thread: Thread | null;
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const mobile = useIsMobile();
  const [view, setView] = useState<"Chat" | "Calendar">("Chat");
  const [highlightId, setHighlightId] = useState<string>();
  const [staffId, setStaffId] = useState("");
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const { pending, error, run } = useAction();

  if (!customerId) return <EmptyState title="No customers yet" hint="Seed the database to add some." />;

  const open = (customer: string, on: string) => router.replace(`/simulator?customer=${customer}&date=${on}`);
  const send = (text: string) => {
    setHighlightId(undefined);
    run(async () => {
      const booked = await simulateMessage(customerId, text);
      if (!booked) return;
      if (booked.date !== date) open(customerId, booked.date);
      if (booked.type === "cancelled") return;
      setHighlightId(booked.bookingId);
      setStaffId("");
      if (mobile) setView("Calendar");
    });
  };

  // Phones show one staff member: the chosen one, else whoever got the new booking.
  const highlighted = day.bookings.find((b) => b.id === highlightId)?.staffId;
  const selected = staffId || (mobile ? (highlighted ?? day.staff[0]?.id ?? "") : "");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="grid shrink-0 grid-cols-2 gap-1 border-b bg-card p-1 md:hidden">
        {(["Chat", "Calendar"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={view === name}
            onClick={() => setView(name)}
            className={cn("min-h-11 rounded-lg text-muted-foreground", view === name && "bg-primary/10 text-primary")}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 md:gap-4 md:p-4">
        {(!mobile || view === "Chat") && (
          <div className={cn("min-h-0 w-full md:w-[360px] md:shrink-0", view !== "Chat" && "max-md:hidden")}>
            <PhoneChat
              customers={options.customers}
              customerId={customerId}
              thread={thread}
              aiEnabled={aiEnabled}
              pending={pending}
              error={error}
              onCustomer={(id) => open(id, date)}
              onSend={send}
            />
          </div>
        )}
        {(!mobile || view === "Calendar") && (
          <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-lg md:border", view !== "Calendar" && "max-md:hidden")}>
            <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
              <h2 className="font-medium">
                {date === today ? "Today" : "Calendar"} · {formatDateString(date)}
              </h2>
              {mobile && (
                <Select aria-label="Staff" value={selected} onChange={(e) => setStaffId(e.target.value)}>
                  {day.staff.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              )}
            </div>
            <div className="min-h-0 flex-1">
              <DayGrid
                date={date}
                staff={day.staff.filter((s) => !selected || s.id === selected)}
                bookings={day.bookings}
                highlightId={highlightId}
                onBlock={(booking) => setDrawer({ booking })}
                onEmpty={(staff, startAt) => setDrawer({ form: { date: istDate(startAt), staffId: staff, startAt: startAt.toISOString() } })}
              />
            </div>
          </section>
        )}
      </div>
      <BookingDrawer key={drawer && "form" in drawer ? `${drawer.form.startAt}${drawer.form.staffId}` : "details"} state={drawer} options={options} onClose={() => setDrawer(null)} />
    </div>
  );
}
