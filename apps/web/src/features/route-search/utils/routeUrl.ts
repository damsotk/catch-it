import type {
  RouteOption,
  RouteSearchRequest,
  RouteSearchResult,
} from "@catch-it/core";
import { formatClock } from "@/lib/format";
import { addDaysTo } from "@/lib/pragueClock";
import type { RouteQuery } from "../hooks/useRouteSearchForm";
import { NOW } from "./routeTime";

const DAY_SEC = 24 * 3600;
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const TIME_FORMAT = /^\d{2}:\d{2}$/;

export function toRouteUrl(request: RouteSearchRequest) {
  const params = new URLSearchParams({
    from: request.origin,
    to: request.destination,
  });
  if (request.date && request.time) {
    params.set("date", request.date);
    params.set(request.arriveBy ? "arrive" : "depart", request.time);
  }
  return `?${params}`;
}

export function parseRouteUrl(search: string): RouteQuery | null {
  const params = new URLSearchParams(search);
  const origin = params.get("from");
  const destination = params.get("to");
  if (!origin || !destination) return null;

  const date = params.get("date") ?? "";
  const mode = params.has("arrive") ? "arrive" : "depart";
  const time = params.get(mode) ?? "";
  const isTimed = DATE_FORMAT.test(date) && TIME_FORMAT.test(time);

  return { origin, destination, when: isTimed ? { mode, date, time } : NOW };
}

// Points at one exact connection. It runs between stops even if the search
// started at the user's location, which means nothing to someone else.
export function toConnectionUrl(found: RouteSearchResult, option: RouteOption) {
  const rides = option.legs.filter((leg) => !leg.transfer);
  const first = rides[0];
  const last = rides[rides.length - 1];

  return toRouteUrl({
    origin: first.stops[0].name,
    destination: last.stops[last.stops.length - 1].name,
    date: addDaysTo(found.date, Math.floor(first.boardTime / DAY_SEC)),
    time: formatClock(first.boardTime),
  });
}
