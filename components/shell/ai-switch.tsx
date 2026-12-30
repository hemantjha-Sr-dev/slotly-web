"use client";

import { useOptimistic, useTransition } from "react";
import { setAiEnabled } from "@/app/actions/settings";
import { Switch } from "@/components/ui/switch";

export function AiSwitch({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useOptimistic(enabled);
  const [, startTransition] = useTransition();
  return (
    <label className="flex shrink-0 items-center gap-2 max-md:min-h-11">
      AI {on ? "on" : "off"}
      <Switch
        checked={on}
        onCheckedChange={(next) =>
          startTransition(async () => {
            setOn(next);
            await setAiEnabled(next);
          })
        }
      />
    </label>
  );
}
