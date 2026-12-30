"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { fromClock, toClock } from "@/lib/format";
import { DAY_NAMES, WEEK, type DayHours } from "./week";

/** Open and close times per weekday, with a closed toggle. */
export function WeekEditor({ days, onChange }: { days: DayHours[]; onChange: (weekday: number, day: DayHours) => void }) {
  return (
    <ul className="flex flex-col divide-y rounded-lg border bg-card">
      {WEEK.map((weekday) => {
        const day = days[weekday];
        const name = DAY_NAMES[weekday];
        const time = (key: "startMin" | "endMin", label: string) => (
          <Input
            type="time"
            step={900}
            aria-label={`${name} ${label}`}
            className="w-auto min-w-0 flex-1 px-1.5"
            value={toClock(day[key])}
            onChange={(e) => e.target.value && onChange(weekday, { ...day, [key]: fromClock(e.target.value) })}
          />
        );
        return (
          <li key={weekday} className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5">
            <span className="w-9 font-medium">{name}</span>
            <label className="flex w-20 items-center gap-2 max-md:min-h-11 max-md:flex-1">
              <Switch checked={day.open} onCheckedChange={(open) => onChange(weekday, { ...day, open })} />
              {day.open ? "Open" : "Closed"}
            </label>
            {day.open && (
              <span className="flex flex-1 items-center gap-2 max-md:basis-full">
                {time("startMin", "opens")}
                <span className="text-muted-foreground">to</span>
                {time("endMin", "closes")}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
