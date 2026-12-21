import type { RouteOption } from "@catch-it/core";
import { formatClock } from "@/lib/format";
import { addDaysTo, formatDay } from "@/lib/pragueClock";

const DAY_SEC = 24 * 3600;
// Further ahead the time on the clock says more than a countdown.
const COUNTDOWN_SEC = 3600;

type Departure = {
  title: string;
  // Counts down next to the title, where asked for.
  seconds?: string;
  detail: string;
  departed: boolean;
};

// What to show first: how soon to leave, or the time when that is far away.
// Rounded down, so nobody is told to have a minute they do not have.
export function describeDeparture(
  { departTimeSec, arriveTimeSec, legs }: RouteOption,
  date: string,
  nowSec: number,
  withSeconds: boolean,
): Departure {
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
  const seconds = `${leftSec % 60} s`;
  const countsSeconds = withSeconds && leftSec > 0;
  const secondsApart = countsSeconds && minutes > 0;

  let when = `in ${minutes} min`;
  if (minutes === 0) when = countsSeconds ? `in ${seconds}` : "now";

  // With a walk first, the time is when to leave, not when the line does.
  // Next to the seconds there is no room to say so.
  const title =
    legs[0].transfer && !secondsApart
      ? `Leave ${when}`
      : when.charAt(0).toUpperCase() + when.slice(1);

  return {
    title,
    ...(secondsApart && { seconds }),
    detail: clock,
    departed: false,
  };
}
