"use client";

import { useState } from "react";
import { saveSalonHours } from "@/app/actions/setup";
import { EmptyState } from "@/components/shared/empty-state";
import type { SetupStaff } from "@/lib/data/setup";
import { SaveForm } from "./drawer-form";
import { CLOSED, type DayHours } from "./week";
import { WeekEditor } from "./week-editor";

/** The salon is open from the earliest start to the latest finish of any staff member. */
function salonWeek(staff: SetupStaff[]): DayHours[] {
  return Array.from({ length: 7 }, (_, weekday) => {
    const hours = staff.flatMap((s) => s.workingHours.filter((h) => h.weekday === weekday));
    if (!hours.length) return CLOSED;
    return { open: true, startMin: Math.min(...hours.map((h) => h.startMin)), endMin: Math.max(...hours.map((h) => h.endMin)) };
  });
}

export function HoursTab({ staff }: { staff: SetupStaff[] }) {
  // Only edited days are saved, so other days keep each person's own hours.
  const [edits, setEdits] = useState<Record<number, DayHours>>({});
  const days = salonWeek(staff).map((day, weekday) => edits[weekday] ?? day);
  if (!staff.length) return <EmptyState title="No staff yet" hint="Add staff before setting hours." />;

  return (
    <SaveForm
      disabled={!Object.keys(edits).length}
      onSaved={() => setEdits({})}
      save={() =>
        saveSalonHours(
          Object.entries(edits).map(([weekday, day]) =>
            day.open
              ? { weekday: Number(weekday), startMin: day.startMin, endMin: day.endMin }
              : { weekday: Number(weekday), closed: true as const },
          ),
        )
      }
    >
      <p className="text-muted-foreground">Saving a changed day sets these hours for all staff. Set one person&apos;s hours under Staff.</p>
      <WeekEditor days={days} onChange={(weekday, day) => setEdits({ ...edits, [weekday]: day })} />
    </SaveForm>
  );
}
