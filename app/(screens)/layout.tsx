import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { AiSwitch } from "@/components/shell/ai-switch";
import { MobileTabs, Sidebar } from "@/components/shell/nav";
import { PageTitle } from "@/components/shell/page-title";
import { getCurrentBusiness } from "@/lib/business";
import { getAiSettings } from "@/lib/settings";

async function Salon() {
  await connection();
  // error.tsx can't catch errors from its own layout; the page below reports them.
  const [business, { enabled }] = await Promise.all([getCurrentBusiness().catch(() => null), getAiSettings()]);
  return (
    <>
      <span className="truncate text-muted-foreground">{business?.name}</span>
      <AiSwitch enabled={enabled} />
    </>
  );
}

export default function ScreensLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-card px-3 md:px-4">
          <div className="flex shrink-0 items-center gap-2">
            {/* Phones have no sidebar, so the logo sits here. */}
            <Image src="/logo.svg" alt="Slotly" width={28} height={28} unoptimized className="md:hidden" />
            <Suspense>
              <PageTitle />
            </Suspense>
          </div>
          <div className="flex min-w-0 items-center gap-3">
            <Suspense>
              <Salon />
            </Suspense>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
        <Suspense>
          <MobileTabs />
        </Suspense>
      </div>
    </div>
  );
}
