import type { SlotOption } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";

/** The nearest free times offered after SLOT_TAKEN. */
export function Alternatives({ slots, onPick }: { slots?: SlotOption[]; onPick: (slot: SlotOption) => void }) {
  return slots?.map((slot) => (
    <Button key={slot.startAt.toISOString()} type="button" variant="outline" onClick={() => onPick(slot)}>
      {formatDateTime(slot.startAt)}
    </Button>
  ));
}
