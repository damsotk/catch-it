// What the clock in Prague shows, wherever the visitor's device is.
export function pragueClock() {
  // Swedish formatting is ISO-like: "2026-12-21 08:30".
  const [date, time] = new Date()
    .toLocaleString("sv-SE", {
      timeZone: "Europe/Prague",
      dateStyle: "short",
      timeStyle: "short",
    })
    .split(" ");
  return { date, time };
}

// Calendar dates are handled in UTC, where every day has 24 hours.
export function addDaysTo(date: string, days: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function formatDay(date: string) {
  const today = pragueClock().date;
  if (date === today) return "today";
  if (date === addDaysTo(today, 1)) return "tomorrow";

  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// Seconds since midnight of `date` in Prague; negative before that day.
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
