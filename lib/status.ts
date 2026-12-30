export function bookingStatus(booking: { status: string; startAt: Date; endAt: Date }, now: Date) {
  if (booking.status === "CANCELLED") return { label: "Cancelled", tint: "bg-destructive/10", active: false };
  if (booking.endAt <= now) return { label: "Done", tint: "bg-muted", active: false };
  if (booking.startAt <= now) return { label: "In progress", tint: "bg-amber-100", active: true };
  return { label: "Upcoming", tint: "bg-primary/10", active: true };
}
