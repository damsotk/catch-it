// Timetables are in Prague time, while servers (Vercel included) run in UTC.
// The returned Date reads as the Prague clock through its local getters.
export function pragueNow() {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Prague" }),
  );
}

export function toDateNum(date) {
  return (
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
  );
}

export function toDaySeconds(date) {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

export function fromDateNum(dateNum) {
  return new Date(
    Math.floor(dateNum / 10000),
    (Math.floor(dateNum / 100) % 100) - 1,
    dateNum % 100,
  );
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function timeToSeconds(value) {
  const [h, m, s] = value.split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s ?? 0);
}

export function secondsToTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}
