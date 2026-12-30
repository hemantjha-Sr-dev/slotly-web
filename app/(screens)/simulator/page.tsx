import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Loading } from "@/components/shared/loading";
import { SimulatorView } from "@/components/simulator/simulator-view";
import { istDate } from "@/lib/booking/time";
import { getCurrentBusiness } from "@/lib/business";
import { getBookingOptions } from "@/lib/data/bookings";
import { getDay } from "@/lib/data/calendar";
import { getCustomerThread } from "@/lib/data/inbox";
import { getAiSettings } from "@/lib/settings";

type Props = { searchParams: Promise<{ customer?: string; date?: string }> };

async function Simulator({ searchParams }: Props) {
  await connection();
  const [params, { id }] = await Promise.all([searchParams, getCurrentBusiness()]);
  const today = istDate(new Date());
  const date = z.iso.date().catch(today).parse(params.date);
  const [day, options, { enabled }] = await Promise.all([getDay(id, date), getBookingOptions(id), getAiSettings()]);
  const customer = options.customers.find((c) => c.id === params.customer) ?? options.customers[0];
  const thread = customer ? await getCustomerThread(id, customer.id) : null;
  return (
    <SimulatorView date={date} today={today} day={day} options={options} customerId={customer?.id} thread={thread} aiEnabled={enabled} />
  );
}

export default function SimulatorPage(props: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <Simulator {...props} />
    </Suspense>
  );
}
