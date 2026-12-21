import type { RouteSearchRequest } from "@catch-it/core";
import { addDaysTo, formatDay, pragueClock } from "@/lib/pragueClock";

export type RouteTimeMode = "now" | "depart" | "arrive";

// `date` (YYYY-MM-DD) and `time` (HH:MM) only matter outside the "now" mode.
export type RouteTime = {
  mode: RouteTimeMode;
  date: string;
  time: string;
};

export const NOW: RouteTime = { mode: "now", date: "", time: "" };

// The feed covers 14 days from the morning it was generated.
const DAYS_AHEAD = 12;

export function withMode(when: RouteTime, mode: RouteTimeMode): RouteTime {
  if (mode === "now") return NOW;
  return when.mode === "now" ? { mode, ...pragueClock() } : { ...when, mode };
}

export const isComplete = ({ mode, date, time }: RouteTime) =>
  mode === "now" || (date !== "" && time !== "");

export function dateLimits() {
  const today = pragueClock().date;
  return { min: today, max: addDaysTo(today, DAYS_AHEAD) };
}

export function toRequestTime({
  mode,
  date,
  time,
}: RouteTime): Partial<RouteSearchRequest> {
  if (mode === "now") return {};
  return { date, time, ...(mode === "arrive" && { arriveBy: true }) };
}

export function describeTime(when: RouteTime) {
  if (when.mode === "now") return "Leave now";
  if (!isComplete(when)) return "Choose a time";
  const verb = when.mode === "arrive" ? "Arrive" : "Leave";
  return `${verb} ${formatDay(when.date)}, ${when.time}`;
}
