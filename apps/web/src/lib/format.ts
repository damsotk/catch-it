import type { Messages } from "@catch-it/core";

export function formatDuration(sec: number, t: Messages) {
  const totalMin = Math.round(sec / 60);
  return t.duration(Math.floor(totalMin / 60), totalMin % 60);
}

export function formatClock(sec: number) {
  const totalMin = Math.floor(sec / 60);
  const minOfDay = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(minOfDay / 60);
  const m = minOfDay % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
