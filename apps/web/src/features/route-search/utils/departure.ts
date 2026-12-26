import type { Messages, RouteOption } from "@catch-it/core";
import { formatClock } from "@/lib/format";
import { addDaysTo, formatDay } from "@/lib/pragueClock";

const DAY_SEC = 24 * 3600;
const COUNTDOWN_SEC = 3600;

type Departure = {
  title: string;
  seconds?: string;
  detail: string;
  departed: boolean;
};

export function describeDeparture(
  { departTimeSec, arriveTimeSec, legs }: RouteOption,
  date: string,
  nowSec: number,
  withSeconds: boolean,
  t: Messages,
): Departure {
  const clock = `${formatClock(departTimeSec)} – ${formatClock(arriveTimeSec)}`;
  const leftSec = departTimeSec - nowSec;

  if (leftSec < 0) {
    return { title: t.departed, detail: clock, departed: true };
  }

  if (leftSec >= COUNTDOWN_SEC) {
    const day = formatDay(
      addDaysTo(date, Math.floor(departTimeSec / DAY_SEC)),
      t,
    );
    return { title: clock, detail: day, departed: false };
  }

  const minutes = Math.floor(leftSec / 60);
  const seconds = `${leftSec % 60} s`;
  const countsSeconds = withSeconds && leftSec > 0;
  const secondsApart = countsSeconds && minutes > 0;

  let when = t.inTime(`${minutes} min`);
  if (minutes === 0) when = countsSeconds ? t.inTime(seconds) : t.now;

  const title =
    legs[0].transfer && !secondsApart
      ? t.leave(when)
      : when.charAt(0).toUpperCase() + when.slice(1);

  return {
    title,
    ...(secondsApart && { seconds }),
    detail: clock,
    departed: false,
  };
}
