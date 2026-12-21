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
