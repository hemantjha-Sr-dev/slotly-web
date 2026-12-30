"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AiSettings } from "@/lib/ai-settings";
import type { Setup } from "@/lib/data/setup";
import { AiTab } from "./ai-tab";
import { HoursTab } from "./hours-tab";
import { ServicesTab } from "./services-tab";
import { StaffTab } from "./staff-tab";

export function SetupView({ setup, settings }: { setup: Setup; settings: AiSettings }) {
  return (
    <div className="h-full overflow-y-auto p-3 md:p-4">
      <Tabs defaultValue="services" className="mx-auto max-w-[760px] gap-4">
        <TabsList className="w-full group-data-horizontal/tabs:h-auto">
          {["Services", "Staff", "Hours", "AI"].map((name) => (
            <TabsTrigger key={name} value={name.toLowerCase()} className="min-h-7 max-md:min-h-11">{name}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="services"><ServicesTab services={setup.services} /></TabsContent>
        <TabsContent value="staff"><StaffTab staff={setup.staff} services={setup.services} /></TabsContent>
        <TabsContent value="hours"><HoursTab staff={setup.staff} /></TabsContent>
        <TabsContent value="ai"><AiTab settings={settings} /></TabsContent>
      </Tabs>
    </div>
  );
}
