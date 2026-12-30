"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { SideDrawer } from "@/components/shared/side-drawer";
import type { SetupService, SetupStaff } from "@/lib/data/setup";
import { formatDay, formatTime } from "@/lib/format";
import { StaffForm } from "./staff-form";
import { DAY_NAMES, WEEK } from "./week";

const clock = (min: number) => formatTime(new Date(Date.UTC(2000, 0, 1, 0, min - 330)));

/** Days that share the same hours, e.g. "Tue, Wed: 10:00 am – 8:00 pm". */
function summary(person: SetupStaff) {
  const groups = new Map<string, string[]>();
  for (const weekday of WEEK) {
    const hours = person.workingHours.find((h) => h.weekday === weekday);
    if (!hours) continue;
    const range = `${clock(hours.startMin)} – ${clock(hours.endMin)}`;
    groups.set(range, [...(groups.get(range) ?? []), DAY_NAMES[weekday]]);
  }
  return [...groups].map(([range, days]) => `${days.join(", ")}: ${range}`);
}

export function StaffTab({ staff, services }: { staff: SetupStaff[]; services: SetupService[] }) {
  const [editing, setEditing] = useState<SetupStaff | "new" | null>(null);
  const names = (person: SetupStaff) =>
    services.filter((s) => person.services.some((x) => x.serviceId === s.id)).map((s) => s.name).join(", ");

  return (
    <div className="flex flex-col gap-3">
      <Button className="self-end" onClick={() => setEditing("new")}>Add staff</Button>
      {!staff.length ? (
        <EmptyState title="No staff yet" hint="Add the people who take bookings." />
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {staff.map((person) => (
            <li key={person.id} className="flex items-start gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{person.name}</p>
                <p>{names(person) || "No services"}</p>
                <div className="text-muted-foreground">
                  {summary(person).map((line) => <p key={line}>{line}</p>)}
                  {!person.workingHours.length && <p>No working hours</p>}
                  {person.timeOff.length > 0 && <p>Days off: {person.timeOff.map((t) => formatDay(t.startAt)).join("; ")}</p>}
                </div>
              </div>
              <Button variant="ghost" size="sm" aria-label={`Edit ${person.name}`} onClick={() => setEditing(person)}>Edit</Button>
            </li>
          ))}
        </ul>
      )}
      <SideDrawer open={editing !== null} title={editing === "new" ? "Add staff" : "Edit staff"} onClose={() => setEditing(null)}>
        {editing && <StaffForm person={editing === "new" ? undefined : editing} services={services} onSaved={() => setEditing(null)} />}
      </SideDrawer>
    </div>
  );
}
