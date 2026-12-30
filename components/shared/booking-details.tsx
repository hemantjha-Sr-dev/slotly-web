import { formatDateTime, formatPrice } from "@/lib/format";
import { bookingStatus } from "@/lib/status";

type Booking = {
  status: string;
  startAt: Date;
  endAt: Date;
  service: { name: string; price: number };
  staff: { name: string };
};

export function BookingDetails({ booking, now, customer }: { booking: Booking; now: Date; customer?: string }) {
  const status = bookingStatus(booking, now);
  const rows = [
    ...(customer ? [["Customer", customer]] : []),
    ["Service", booking.service.name],
    ["Price", formatPrice(booking.service.price)],
    ["Time", formatDateTime(booking.startAt)],
    ["Staff", booking.staff.name],
  ];
  return (
    <dl className="flex flex-col gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right">{value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Status</dt>
        <dd className={`rounded-lg px-2 ${status.tint}`}>{status.label}</dd>
      </div>
    </dl>
  );
}
