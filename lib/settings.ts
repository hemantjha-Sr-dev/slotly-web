import { cookies } from "next/headers";
import { aiSettingsSchema, defaultAiSettings, type AiSettings } from "./ai-settings";

// Kept in a cookie because the schema has no columns for these yet.
const COOKIE = "ai-settings";

export async function getAiSettings(): Promise<AiSettings> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return defaultAiSettings;
  try {
    return aiSettingsSchema.parse(JSON.parse(raw));
  } catch {
    return defaultAiSettings;
  }
}

/** Server actions only. */
export async function saveAiSettings(settings: AiSettings) {
  (await cookies()).set(COOKIE, JSON.stringify(settings), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
