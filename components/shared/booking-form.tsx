"use client";

import { useState } from "react";
import { bookAppointment, moveAppointment, type SlotOption } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { istDate } from "@/lib/booking/time";
import type { BookingOptions } from "@/lib/data/bookings";
import { formatPrice } from "@/lib/format";
import { Alternatives } from "./alternatives";
import { ErrorText, Field, Select } from "./field";
import { SlotPicker } from "./slot-picker";
import { useAction } from "./use-action";

export type FormStart = {
  date: string;
  staffId?: string;
  startAt?: string;
  customerId?: string;
  /** Set when rescheduling. */
  booking?: { id: string; serviceId: string; staffId: string };
};

const NEW = "new";

/** New booking, or reschedule when `start.booking` is set. */
export function BookingForm({ options, start, onDone }: { options: BookingOptions; start: FormStart; onDone: () => void }) {
  const moving = start.booking;
  const [serviceId, setServiceId] = useState(moving?.serviceId ?? "");
  const [staffId, setStaffId] = useState(moving?.staffId ?? start.staffId ?? "");
  const [date, setDate] = useState(start.date);
  const [startAt, setStartAt] = useState(start.startAt);
  const [customerId, setCustomerId] = useState(start.customerId ?? "");
  const [customer, setCustomer] = useState({ name: "", phone: "+91" });
  const [alternatives, setAlternatives] = useState<SlotOption[]>();
  const [version, setVersion] = useState(0);
  const { pending, error, setError, run } = useAction();

  const staff = options.staff.filter((s) => !serviceId || s.services.some((x) => x.serviceId === serviceId));
  const change = (set: (value: string) => void) => (e: { target: { value: string } }) => {
    set(e.target.value);
    setStartAt(undefined);
    setAlternatives(undefined);
    setError("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startAt) return setError("Pick a time.");
    if (!moving && !customerId) return setError("Pick a customer.");
    run(async () => {
      const result = moving
        ? await moveAppointment({ bookingId: moving.id, staffId: staffId || undefined, startAt })
        : await bookAppointment({
            serviceId,
            staffId: staffId || undefined,
            startAt,
            ...(customerId === NEW ? { customer } : { customerId }),
          });
      if (result.ok) return onDone();
      setError(result.message);
      setAlternatives(result.alternatives);
      setStartAt(undefined);
      setVersion((v) => v + 1);
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {!moving && (
        <>
          <Field label="Customer">
            <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select…</option>
              <option value={NEW}>+ New customer</option>
              {options.customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name ?? c.phone}</option>
              ))}
            </Select>
          </Field>
          {customerId === NEW && (
            <>
              <Field label="Name">
                <Input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
              </Field>
              <Field label="Phone">
                <Input type="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
              </Field>
            </>
          )}
          <Field label="Service">
            <Select
              value={serviceId}
              onChange={(e) => {
                const next = e.target.value;
                setServiceId(next);
                if (!options.staff.find((s) => s.id === staffId)?.services.some((x) => x.serviceId === next)) setStaffId("");
                setAlternatives(undefined);
                setError("");
              }}
            >
              <option value="">Select…</option>
              {options.services.map((s) => (
                <option key={s.id} value={s.id}>{`${s.name} · ${s.durationMin} min · ${formatPrice(s.price)}`}</option>
              ))}
            </Select>
          </Field>
        </>
      )}
      <Field label="Staff">
        <Select value={staffId} onChange={change(setStaffId)}>
          {!moving && <option value="">Anyone free</option>}
          {staff.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </Select>
      </Field>
      <Field label="Date">
        <Input type="date" min={istDate(new Date())} value={date} onChange={change(setDate)} />
      </Field>
      <SlotPicker
        serviceId={serviceId}
        date={date}
        staffId={staffId || undefined}
        bookingId={moving?.id}
        version={version}
        selected={startAt}
        onSelect={(time) => { setStartAt(time); setError(""); setAlternatives(undefined); }}
      />
      <ErrorText>{error}</ErrorText>
      <Alternatives
        slots={alternatives}
        onPick={(slot) => {
          setDate(istDate(slot.startAt));
          setStartAt(slot.startAt.toISOString());
          setError("");
          setAlternatives(undefined);
        }}
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : moving ? "Move booking" : "Book"}
      </Button>
    </form>
  );
}
