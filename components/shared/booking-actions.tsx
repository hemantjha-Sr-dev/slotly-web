"use client";

import { useState } from "react";
import { cancelAppointment } from "@/app/actions/bookings";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { ConfirmDialog } from "./confirm-dialog";
import { ErrorText } from "./field";
import { useAction } from "./use-action";

export function BookingActions({
  booking, onReschedule, onCancelled,
}: {
  booking: { id: string; startAt: Date; service: { name: string } };
  onReschedule: () => void;
  onCancelled?: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const { pending, error, run } = useAction();
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onReschedule}>Reschedule</Button>
        <Button variant="destructive" onClick={() => setConfirming(true)}>Cancel</Button>
      </div>
      <ErrorText>{error}</ErrorText>
      <ConfirmDialog
        open={confirming}
        title="Cancel this booking?"
        description={`${booking.service.name} on ${formatDateTime(booking.startAt)}. The time becomes free for others.`}
        confirmLabel="Cancel booking"
        pending={pending}
        onClose={() => setConfirming(false)}
        onConfirm={() =>
          run(async () => {
            const result = await cancelAppointment(booking.id);
            setConfirming(false);
            if (!result.ok) throw new Error(result.message);
            onCancelled?.();
          })
        }
      />
    </>
  );
}
