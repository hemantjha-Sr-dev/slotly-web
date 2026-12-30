import { connection } from "next/server";
import { Suspense } from "react";
import { SetupView } from "@/components/setup/setup-view";
import { Loading } from "@/components/shared/loading";
import { istDate } from "@/lib/booking/time";
import { getCurrentBusiness } from "@/lib/business";
import { getSetup } from "@/lib/data/setup";
import { getAiSettings } from "@/lib/settings";

async function Setup() {
  await connection();
  const { id } = await getCurrentBusiness();
  const [setup, settings] = await Promise.all([getSetup(id, istDate(new Date())), getAiSettings()]);
  return <SetupView setup={setup} settings={settings} />;
}

export default function SetupPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Setup />
    </Suspense>
  );
}
