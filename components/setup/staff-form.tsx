"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { saveStaff } from "@/app/actions/setup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { istDate } from "@/lib/booking/time";
import type { SetupService, SetupStaff } from "@/lib/data/setup";
import { formatDateString, formatDay } from "@/lib/format";
import { SaveForm } from "./drawer-form";
import { CLOSED, type DayHours } from "./week";
import { WeekEditor } from "./week-editor";

export function StaffForm({ person, services, onSaved }: { person?: SetupStaff; services: SetupService[]; onSaved: () => void }) {
  const [name, setName] = useState(person?.name ?? "");
  const [serviceIds, setServiceIds] = useState(person?.services.map((s) => s.serviceId) ?? []);
  const [days, setDays] = useState<DayHours[]>(() =>
    Array.from({ length: 7 }, (_, weekday) => {
      const hours = person?.workingHours.find((h) => h.weekday === weekday);
      return hours ? { open: true, startMin: hours.startMin, endMin: hours.endMin } : CLOSED;
    }),
  );
  const [timeOff, setTimeOff] = useState(person?.timeOff ?? []);
  const [daysOff, setDaysOff] = useState<string[]>([]);

  const save = () =>
    saveStaff({
      id: person?.id,
      name,
      serviceIds: serviceIds.filter((id) => services.some((s) => s.id === id)),
      hours: days.flatMap((day, weekday) => (day.open ? [{ weekday, startMin: day.startMin, endMin: day.endMin }] : [])),
      daysOff,
      removedTimeOffIds: (person?.timeOff ?? []).filter((t) => !timeOff.includes(t)).map((t) => t.id),
    });

  const chip = (key: string, label: string, remove: () => void) => (
    <li key={key}>
      <Button type="button" variant="outline" size="sm" aria-label={`Remove day off ${label}`} onClick={remove}>
        {label} <X />
      </Button>
    </li>
  );

  return (
    <SaveForm save={save} onSaved={onSaved}>
      <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <fieldset>
        <legend className="mb-1 text-muted-foreground">Services</legend>
        {services.map((service) => (
          <label key={service.id} className="flex min-h-8 items-center gap-2 max-md:min-h-11">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={serviceIds.includes(service.id)}
              onChange={(e) => setServiceIds(e.target.checked ? [...serviceIds, service.id] : serviceIds.filter((id) => id !== service.id))}
            />
            {service.name}
          </label>
        ))}
      </fieldset>
      <div>
        <p className="mb-1 text-muted-foreground">Weekly hours</p>
        <WeekEditor days={days} onChange={(weekday, day) => setDays(days.map((d, i) => (i === weekday ? day : d)))} />
      </div>
      <Field label="Add a day off">
        <Input
          type="date"
          min={istDate(new Date())}
          value=""
          onChange={(e) => e.target.value && !daysOff.includes(e.target.value) && setDaysOff([...daysOff, e.target.value])}
        />
      </Field>
      <ul className="flex flex-wrap gap-2">
        {timeOff.map((t) => chip(t.id, formatDay(t.startAt), () => setTimeOff(timeOff.filter((x) => x !== t))))}
        {daysOff.map((date) => chip(date, formatDateString(date), () => setDaysOff(daysOff.filter((d) => d !== date))))}
      </ul>
    </SaveForm>
  );
}
