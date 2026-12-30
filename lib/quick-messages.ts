export type Intent = "services" | "book" | "later" | "cancel" | "human";

export const QUICK_MESSAGES: { intent: Intent; text: string }[] = [
  { intent: "services", text: "Aap log kya services dete ho?" },
  { intent: "book", text: "Aaj haircut book kar do" },
  { intent: "later", text: "Thoda late kar do, 1 ghanta baad" },
  { intent: "cancel", text: "Meri booking cancel kar do" },
  { intent: "human", text: "Mujhe owner se baat karni hai" },
];
