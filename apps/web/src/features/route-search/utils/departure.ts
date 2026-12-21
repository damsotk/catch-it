import type { RouteOption } from "@catch-it/core";
import { formatClock } from "@/lib/format";
import { addDaysTo, formatDay } from "@/lib/pragueClock";

const DAY_SEC = 24 * 3600;
// Further ahead the time on the clock says more than a countdown.
const COUNTDOWN_SEC = 3600;

// What to show first: how soon to leave, or the time when that is far away.
// Rounded down, so nobody is told to have a minute they do not have.
export function describeDeparture(
  { departTimeSec, arriveTimeSec, legs }: RouteOption,
  date: string,
  nowSec: number,
) {
  const clock = `${formatClock(departTimeSec)} – ${formatClock(arriveTimeSec)}`;
  const leftSec = departTimeSec - nowSec;

  if (leftSec < 0) {
    return { title: "Departed", detail: clock, departed: true };
  }

  if (leftSec >= COUNTDOWN_SEC) {
    const day = formatDay(addDaysTo(date, Math.floor(departTimeSec / DAY_SEC)));
    return { title: clock, detail: day, departed: false };
  }

  const minutes = Math.floor(leftSec / 60);
  const when = minutes === 0 ? "now" : `in ${minutes} min`;
  // With a walk first, the time is when to leave, not when the line does.
  const title = legs[0].transfer
    ? `Leave ${when}`
    : when.charAt(0).toUpperCase() + when.slice(1);
  return { title, detail: clock, departed: false };
}
