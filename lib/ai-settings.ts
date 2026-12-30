import { z } from "zod";

export const LANGUAGES = ["Hinglish", "Hindi", "English"] as const;
export const HANDOVER_RULES = {
  asks: "Customer asks for a person",
  complaint: "Customer is unhappy or complains",
  price: "Customer asks for a discount",
} as const;

export const aiSettingsSchema = z.object({
  enabled: z.boolean(),
  greeting: z.string().trim().min(1, "Write a greeting").max(300),
  tone: z.enum(["Friendly", "Formal"]),
  languages: z.array(z.enum(LANGUAGES)).min(1, "Pick at least one language"),
  handover: z.array(z.enum(["asks", "complaint", "price"])),
});

export type AiSettings = z.infer<typeof aiSettingsSchema>;

export const defaultAiSettings: AiSettings = {
  enabled: true,
  greeting: "Namaste! Glow Studio Salon mein aapka swagat hai.",
  tone: "Friendly",
  languages: ["Hinglish", "Hindi", "English"],
  handover: ["asks", "complaint"],
};

export function sampleReply({ greeting, tone, languages }: AiSettings) {
  const friendly = tone === "Friendly";
  const line = {
    Hinglish: friendly
      ? "Haan ji, bilkul! Haircut ke liye kal kaunsa time theek rahega? 😊"
      : "Ji zaroor. Haircut ke liye aap kal kis samay aana chahenge?",
    Hindi: friendly
      ? "हाँ जी, बिल्कुल! कल आप कितने बजे आना चाहेंगे? 😊"
      : "जी अवश्य। कृपया बताइए, कल आप किस समय आना चाहेंगे?",
    English: friendly
      ? "Sure! What time works for your haircut tomorrow? 😊"
      : "Certainly. What time would you prefer for your haircut tomorrow?",
  };
  return `${greeting}\n${line[languages[0] ?? "Hinglish"]}`;
}
