import { istDate } from "./booking/time";

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
  return (value: Date) => formatter.format(value);
};

export const formatTime = format({ hour: "numeric", minute: "2-digit", hour12: true });
export const formatDay = format({ weekday: "short", day: "numeric", month: "short" });
export const formatDateTime = (value: Date) => `${formatDay(value)}, ${formatTime(value)}`;

/** A YYYY-MM-DD calendar date, e.g. "Wed, 30 Dec". */
export const formatDateString = (date: string) => formatDay(new Date(`${date}T06:30:00Z`));

export const formatPrice = (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`;

/** Minutes after midnight IST. */
export const istMinutes = (value: Date) => {
  const shifted = new Date(value.getTime() + 330 * 60_000);
  return shifted.getUTCHours() * 60 + shifted.getUTCMinutes();
};

/** 570 -> "09:30", for time inputs. */
export const toClock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const fromClock = (clock: string) => {
  const [hour, minute] = clock.split(":").map(Number);
  return hour * 60 + minute;
};

/** When a chat row or message happened: time if today, else the day. */
export const formatWhen = (value: Date, now: Date) =>
  istDate(value) === istDate(now) ? formatTime(value) : formatDay(value);
