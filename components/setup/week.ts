// Monday first, as the salon reads its week. Values match the database: 0 = Sunday.
export const WEEK = [1, 2, 3, 4, 5, 6, 0];
export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type DayHours = { open: boolean; startMin: number; endMin: number };
export const CLOSED: DayHours = { open: false, startMin: 600, endMin: 1200 };
