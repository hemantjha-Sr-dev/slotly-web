"use client";

import { useState } from "react";
import { saveService } from "@/app/actions/setup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { SideDrawer } from "@/components/shared/side-drawer";
import type { SetupService } from "@/lib/data/setup";
import { formatPrice } from "@/lib/format";
import { SaveForm } from "./drawer-form";

function ServiceForm({ service, onSaved }: { service?: SetupService; onSaved: () => void }) {
  const [name, setName] = useState(service?.name ?? "");
  const [durationMin, setDuration] = useState(String(service?.durationMin ?? 30));
  const [price, setPrice] = useState(String(service?.price ?? ""));
  return (
    <SaveForm
      onSaved={onSaved}
      save={() => saveService({ id: service?.id, name, durationMin: Number(durationMin), price: price === "" ? -1 : Number(price) })}
    >
      <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Duration (minutes)">
        <Input type="number" step={15} min={15} value={durationMin} onChange={(e) => setDuration(e.target.value)} />
      </Field>
      <Field label="Price (₹)"><Input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
    </SaveForm>
  );
}

export function ServicesTab({ services }: { services: SetupService[] }) {
  // null: closed. "new": adding. Otherwise the service being edited.
  const [editing, setEditing] = useState<SetupService | "new" | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <Button className="self-end" onClick={() => setEditing("new")}>Add service</Button>
      {!services.length ? (
        <EmptyState title="No services yet" hint="Add one so customers can book." />
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          <table className="w-full">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-normal">Name</th>
                <th className="px-2 py-2 font-normal">Duration</th>
                <th className="px-2 py-2 font-normal">Price</th>
                <th><span className="sr-only">Edit</span></th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id} className="border-b last:border-0">
                  <td className="px-3 py-2">{service.name}</td>
                  <td className="px-2 whitespace-nowrap">{service.durationMin} min</td>
                  <td className="px-2">{formatPrice(service.price)}</td>
                  <td className="px-2 text-right">
                    <Button variant="ghost" size="sm" aria-label={`Edit ${service.name}`} onClick={() => setEditing(service)}>Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <SideDrawer open={editing !== null} title={editing === "new" ? "Add service" : "Edit service"} onClose={() => setEditing(null)}>
        {editing && <ServiceForm service={editing === "new" ? undefined : editing} onSaved={() => setEditing(null)} />}
      </SideDrawer>
    </div>
  );
}
