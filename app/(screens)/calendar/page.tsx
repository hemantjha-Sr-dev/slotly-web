import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { CalendarView } from "@/components/calendar/calendar-view";
import { Loading } from "@/components/shared/loading";
import { istDate } from "@/lib/booking/time";
import { getCurrentBusiness } from "@/lib/business";
import { getBookingOptions } from "@/lib/data/bookings";
import { getDay } from "@/lib/data/calendar";

type Props = { searchParams: Promise<{ date?: string }> };

async function Calendar({ searchParams }: Props) {
  await connection();
  const [params, { id }] = await Promise.all([searchParams, getCurrentBusiness()]);
  const today = istDate(new Date());
  const date = z.iso.date().catch(today).parse(params.date);
  const [day, options] = await Promise.all([getDay(id, date), getBookingOptions(id)]);
  return <CalendarView date={date} today={today} day={day} options={options} />;
}

export default function CalendarPage(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Calendar {...props} />
    </Suspense>
  );
}
