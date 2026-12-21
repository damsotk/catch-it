import { NextResponse } from "next/server";
import type {
  RouteLeg,
  RouteLegStop,
  RouteSearchRequest,
  RouteSearchResult,
} from "@catch-it/core";
import {
  pragueNow,
  timeToSeconds,
  toDateNum,
  toDaySeconds,
} from "@/server/gtfs/pragueTime.mjs";
import { searchDepartures } from "@/server/gtfs/search.mjs";
import {
  findStopsByName,
  getTimetable,
  sliceShape,
} from "@/server/gtfs/timetable.mjs";
import type {
  EngineLeg,
  EngineOption,
  GtfsEntrance,
  GtfsStop,
} from "@/server/gtfs/types";

export const runtime = "nodejs";

const MAX_OPTIONS = 15;

type Timetable = Awaited<ReturnType<typeof getTimetable>>;

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type Point = { lat: number; lon: number };

function distance2(a: Point, b: Point): number {
  const dx = (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180);
  const dy = a.lat - b.lat;
  return dx * dx + dy * dy;
}

function entranceFor(
  stop: GtfsStop,
  other: GtfsStop,
  timetable: Timetable,
): GtfsEntrance | null {
  if (!stop.stationId || other.stationId === stop.stationId) return null;

  const entrances: GtfsEntrance[] | undefined =
    timetable.entrancesByStation.get(stop.stationId);
  if (!entrances?.length) return null;

  return entrances.reduce((best, entrance) =>
    distance2(entrance, other) < distance2(best, other) ? entrance : best,
  );
}

function walkLeg(leg: EngineLeg, timetable: Timetable) {
  const [from, to] = leg.stops;
  const exit = entranceFor(from, to, timetable);
  const entry = entranceFor(to, from, timetable);

  const points = leg.stops.map(
    (stop) => [stop.lon, stop.lat] as [number, number],
  );
  if (exit) points[0] = [exit.lon, exit.lat];
  if (entry) points[points.length - 1] = [entry.lon, entry.lat];

  return {
    geometry: points,
    ...(exit && { startEntrance: exit.code }),
    ...(entry && { endEntrance: entry.code }),
  };
}

function toWireLeg(leg: EngineLeg, timetable: Timetable): RouteLeg {
  const stops: RouteLegStop[] = leg.stops.map(({ id, name, lat, lon }) => ({
    id,
    name,
    lat,
    lon,
  }));

  const base = {
    transfer: leg.transfer,
    routeName: leg.routeName,
    routeColor: leg.routeColor ? `#${leg.routeColor}` : null,
    headsign: leg.headsign,
    boardTime: leg.boardTime,
    alightTime: leg.alightTime,
    stops,
  };

  if (leg.transfer) return { ...base, ...walkLeg(leg, timetable) };

  const exact = sliceShape(
    timetable,
    leg.shapeId,
    leg.boardDist,
    leg.alightDist,
  ) as RouteLeg["geometry"] | null;

  return {
    ...base,
    geometry:
      exact ?? stops.map((stop) => [stop.lon, stop.lat] as [number, number]),
  };
}

export async function POST(request: Request) {
  let body: Partial<RouteSearchRequest>;
  try {
    body = await request.json();
  } catch {
    return error("Invalid JSON body.", 400);
  }

  const origin = body.origin?.trim() ?? "";
  const destination = body.destination?.trim() ?? "";

  if (!origin || !destination) {
    return error("Both origin and destination are required.", 400);
  }

  const now = pragueNow();
  const date = toDateNum(now);
  let startTimeSec = toDaySeconds(now);
  if (body.time) {
    if (!/^\d{1,2}:\d{2}$/.test(body.time)) {
      return error(`Invalid time "${body.time}", expected HH:MM.`, 400);
    }
    startTimeSec = timeToSeconds(`${body.time}:00`);
  }

  const timetable = await getTimetable();

  if (date > timetable.feedEndDate) {
    return error(
      `Timetable data expired on ${timetable.feedEndDate} and has not been updated yet.`,
      503,
    );
  }

  const origins = findStopsByName(timetable, origin);
  if (origins.length === 0) {
    return error(`No stop found matching "${origin}".`, 404);
  }

  const destinations = findStopsByName(timetable, destination);
  if (destinations.length === 0) {
    return error(`No stop found matching "${destination}".`, 404);
  }

  const options: EngineOption[] = searchDepartures(
    timetable,
    origins,
    destinations,
    date,
    startTimeSec,
    MAX_OPTIONS,
  );

  if (options.length === 0) {
    return error(
      `No route found from "${origin}" to "${destination}" within the round limit.`,
      404,
    );
  }

  const result: RouteSearchResult = {
    origin,
    destination,
    departureTimeSec: startTimeSec,
    options: options.map((option) => ({
      departTimeSec: option.departTimeSec,
      arriveTimeSec: option.arriveTimeSec,
      durationSec: option.durationSec,
      transfers: option.transfers,
      isFastest: option.isFastest,
      legs: option.legs.map((leg) => toWireLeg(leg, timetable)),
    })),
  };

  return NextResponse.json(result);
}
