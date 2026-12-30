"use client";

import { useState } from "react";
import { updateAiSettings } from "@/app/actions/settings";
import { Textarea } from "@/components/ui/textarea";
import { Field, Select } from "@/components/shared/field";
import { HANDOVER_RULES, LANGUAGES, sampleReply, type AiSettings } from "@/lib/ai-settings";
import { SaveForm } from "./drawer-form";

export function AiTab({ settings }: { settings: AiSettings }) {
  const [draft, setDraft] = useState(settings);
  const set = (change: Partial<AiSettings>) => setDraft({ ...draft, ...change });

  const checks = <T extends string>(legend: string, options: [T, string][], value: T[], onChange: (next: T[]) => void) => (
    <fieldset>
      <legend className="mb-1 text-muted-foreground">{legend}</legend>
      {options.map(([key, label]) => (
        <label key={key} className="flex min-h-8 items-center gap-2 max-md:min-h-11">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={value.includes(key)}
            onChange={(e) => onChange(e.target.checked ? [...value, key] : value.filter((v) => v !== key))}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* The AI on/off switch lives in the top bar, so keep its current value. */}
      <SaveForm save={() => updateAiSettings({ ...draft, enabled: settings.enabled })}>
        <Field label="Greeting">
          <Textarea rows={3} value={draft.greeting} onChange={(e) => set({ greeting: e.target.value })} />
        </Field>
        <Field label="Tone">
          <Select value={draft.tone} onChange={(e) => set({ tone: e.target.value as AiSettings["tone"] })}>
            <option>Friendly</option>
            <option>Formal</option>
          </Select>
        </Field>
        {checks("Languages", LANGUAGES.map((l) => [l, l]), draft.languages, (languages) => set({ languages }))}
        {checks(
          "Hand over to a human when",
          Object.entries(HANDOVER_RULES) as [AiSettings["handover"][number], string][],
          draft.handover,
          (handover) => set({ handover }),
        )}
      </SaveForm>
      <section aria-live="polite" className="self-start rounded-lg border bg-card p-3">
        <h2 className="mb-2 text-muted-foreground">Sample reply</h2>
        <p className="mb-2 w-fit rounded-lg border px-3 py-2">Haircut karwana hai</p>
        <p className="ml-auto w-fit rounded-lg bg-primary/10 px-3 py-2 break-words whitespace-pre-wrap">{sampleReply(draft)}</p>
      </section>
    </div>
  );
}
