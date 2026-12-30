"use server";

import { revalidatePath } from "next/cache";
import { aiSettingsSchema, type AiSettings } from "@/lib/ai-settings";
import { getAiSettings, saveAiSettings } from "@/lib/settings";

export async function updateAiSettings(input: AiSettings) {
  const parsed = aiSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: parsed.error.issues[0].message };
  await saveAiSettings(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function setAiEnabled(enabled: boolean) {
  await saveAiSettings({ ...(await getAiSettings()), enabled: enabled === true });
  revalidatePath("/", "layout");
}
