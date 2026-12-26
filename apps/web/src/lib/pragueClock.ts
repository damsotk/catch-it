import type { Messages } from "@catch-it/core";

export function pragueClock() {
  const [date, time] = new Date()
    .toLocaleString("sv-SE", {
      timeZone: "Europe/Prague",
      dateStyle: "short",
      timeStyle: "short",
    })
    .split(" ");
  return { date, time };
}

export function addDaysTo(date: string, days: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function formatDay(date: string, t: Messages) {
  const today = pragueClock().date;
  if (date === today) return t.today;
  if (date === addDaysTo(today, 1)) return t.tomorrow;

  return new Date(`${date}T00:00:00Z`).toLocaleDateString(t.locale, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function secondsSince(date: string) {
  const now = new Date().toLocaleString("sv-SE", {
    timeZone: "Europe/Prague",
    dateStyle: "short",
    timeStyle: "medium",
  });
  return (
    (Date.parse(`${now.replace(" ", "T")}Z`) -
      Date.parse(`${date}T00:00:00Z`)) /
    1000
  );
}
