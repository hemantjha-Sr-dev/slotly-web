import { cn } from "@/lib/utils";

/** Initials on a soft colour that stays the same for a given name. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const color = ([...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 5) + 1;
  const initials = name.startsWith("+")
    ? "#"
    : name.split(/\s+/).slice(0, 2).map((word) => [...word][0]).join("").toUpperCase();
  return (
    <span
      aria-hidden
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold", className)}
      style={{ backgroundColor: `color-mix(in srgb, var(--service-${color}) 55%, white)` }}
    >
      {initials}
    </span>
  );
}
