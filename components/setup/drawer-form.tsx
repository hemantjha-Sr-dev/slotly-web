"use client";

import { Button } from "@/components/ui/button";
import type { SaveResult } from "@/app/actions/setup";
import { ErrorText } from "@/components/shared/field";
import { useAction } from "@/components/shared/use-action";
import { cn } from "@/lib/utils";

/** A form that saves through a server action and shows its error. */
export function SaveForm({
  save, onSaved, disabled, className, children,
}: {
  save: () => Promise<SaveResult>;
  onSaved?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { pending, error, setError, run } = useAction();
  return (
    <form
      noValidate
      className={cn("flex flex-col gap-3", className)}
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const result = await save();
          if (result.ok) onSaved?.();
          else setError(result.message);
        });
      }}
    >
      {children}
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={pending || disabled} className="self-start max-md:self-stretch">
        {pending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
