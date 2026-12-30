// India has one time zone and no daylight saving, so a fixed offset is exact.
const IST_OFFSET_MIN = 330;
const MINUTE = 60_000;

export const addMinutes = (date: Date, min: number) => new Date(date.getTime() + min * MINUTE);

/** The UTC instant for `minutes` after midnight IST on `date` (YYYY-MM-DD). */
export const istToUtc = (date: string, minutes: number) =>
  addMinutes(new Date(`${date}T00:00:00Z`), minutes - IST_OFFSET_MIN);

/** The IST calendar date (YYYY-MM-DD) of an instant. */
export const istDate = (instant: Date) =>
  addMinutes(instant, IST_OFFSET_MIN).toISOString().slice(0, 10);

export const addDays = (date: string, days: number) =>
  addMinutes(new Date(`${date}T00:00:00Z`), days * 24 * 60).toISOString().slice(0, 10);

/** 0 = Sunday ... 6 = Saturday. */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** For display, e.g. "4 Jan 2027, 10:15 am". */
export const formatIst = (instant: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(instant);
