import type { Messages, RouteSearchRequest } from "@catch-it/core";
import { addDaysTo, formatDay, pragueClock } from "@/lib/pragueClock";

export type RouteTimeMode = "now" | "depart" | "arrive";

export type RouteTime = {
  mode: RouteTimeMode;
  date: string;
  time: string;
};

export const NOW: RouteTime = { mode: "now", date: "", time: "" };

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

export function describeTime(when: RouteTime, t: Messages) {
  if (when.mode === "now") return t.leaveNow;
  if (!isComplete(when)) return t.chooseTime;
  const describe = when.mode === "arrive" ? t.arriveAt : t.leaveAt;
  return describe(formatDay(when.date, t), when.time);
}
