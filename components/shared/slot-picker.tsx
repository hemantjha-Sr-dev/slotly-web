"use client";

import { useEffect, useState } from "react";
import { fetchSlots, type SlotOption } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/format";

type Query = { serviceId: string; date: string; staffId?: string; bookingId?: string; version: number };

/** Free times from getSlots(), one chip per start time. */
export function SlotPicker({
  serviceId, date, staffId, bookingId, version, selected, onSelect,
}: Query & { selected?: string; onSelect: (startAt?: string) => void }) {
  const [result, setResult] = useState<{ key: string; slots?: SlotOption[] }>({ key: "" });
  const [retry, setRetry] = useState(0);
  const key = JSON.stringify([serviceId, date, staffId, bookingId, version, retry]);

  useEffect(() => {
    let stale = false;
    if (!serviceId || !date) return;
    fetchSlots({ serviceId, date, staffId, bookingId }).then(
      (slots) => {
        if (stale) return;
        setResult({ key, slots });
        if (selected && !slots.some((s) => s.startAt.toISOString() === selected)) onSelect(undefined);
      },
      () => !stale && setResult({ key }),
    );
    return () => {
      stale = true;
    };
    // Refetch on a new query only, not when the selection changes.
  }, [key, serviceId, date, staffId, bookingId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!serviceId || !date) return <p className="text-muted-foreground">Choose a service and date.</p>;
  if (result.key !== key) return <p role="status" className="animate-pulse text-muted-foreground">Finding free times…</p>;
  if (!result.slots) {
    return (
      <p role="alert" className="text-destructive">
        Couldn&apos;t load times.{" "}
        <button type="button" className="underline max-md:min-h-11" onClick={() => setRetry(retry + 1)}>Retry</button>
      </p>
    );
  }
  const times = [...new Set(result.slots.map((s) => s.startAt.toISOString()))];
  if (!times.length) return <p className="text-muted-foreground">No free times on this day.</p>;

  return (
    <div className="grid grid-cols-3 gap-1.5">
      {times.map((time) => (
        <Button
          key={time}
          type="button"
          variant="outline"
          aria-pressed={selected === time}
          className={selected === time ? "border-primary bg-primary/10 text-primary" : ""}
          onClick={() => onSelect(time)}
        >
          {formatTime(new Date(time))}
        </Button>
      ))}
    </div>
  );
}
