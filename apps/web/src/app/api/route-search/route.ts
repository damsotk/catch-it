import { NextResponse } from "next/server";
import type {
  Coordinates,
  RouteLeg,
  RouteLegStop,
  RouteSearchRequest,
  RouteSearchResult,
} from "@catch-it/core";
import {
  resolveDeparture,
  toDateNum,
  toIsoDate,
} from "@/server/gtfs/pragueTime.mjs";
import {
  searchArrivals,
  searchDepartures,
  walkBetween,
} from "@/server/gtfs/search.mjs";
import {
  findStopsByName,
  getTimetable,
  placeFromLocation,
  placeFromStops,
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

class PlaceError extends Error {}

const isCoordinates = (value: unknown): value is Coordinates =>
  typeof value === "object" &&
  value !== null &&
  Number.isFinite((value as Coordinates).lat) &&
  Number.isFinite((value as Coordinates).lon);

function findPlace(
  timetable: Timetable,
  name: string,
  location: Coordinates | undefined,
) {
  const place = isCoordinates(location)
    ? placeFromLocation(timetable, name, location)
    : placeFromStops(findStopsByName(timetable, name));

  if (place.walks.size === 0) {
    throw new PlaceError(
      place.location
        ? "There are no stops within walking distance of your location. Choose a stop instead."
        : `There is no stop called "${name}". Choose one from the suggestions.`,
    );
  }

  return place;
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
    return error("Choose both where to start and where to go.", 400);
  }

  if (body.time && !/^\d{1,2}:\d{2}$/.test(body.time)) {
    return error("This time could not be read. Choose it again.", 400);
  }
  if (body.date && !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    return error("This date could not be read. Choose it again.", 400);
  }
  const { date, startTimeSec } = resolveDeparture(
    body.time,
    body.date ? Number(body.date.replaceAll("-", "")) : undefined,
  );

  const timetable = await getTimetable();

  if (body.date && !timetable.runsByDate.has(toDateNum(date))) {
    return error(
      "The timetable does not cover this date. Choose an earlier or a later one.",
      404,
    );
  }

  if (toDateNum(date) > timetable.feedEndDate) {
    console.error(`Timetable data expired on ${timetable.feedEndDate}.`);
    return error(
      "The timetable is out of date and is being updated. Try again later.",
      503,
    );
  }

  let from;
  let to;
  try {
    from = findPlace(timetable, origin, body.originLocation);
    to = findPlace(timetable, destination, body.destinationLocation);
  } catch (cause) {
    if (cause instanceof PlaceError) return error(cause.message, 404);
    throw cause;
  }

  const walkSec = walkBetween(from, to);
  if (walkSec === 0) {
    return error(
      "You are already there: the start and the destination are the same. Change one of them.",
      400,
    );
  }

  const search = body.arriveBy && body.time ? searchArrivals : searchDepartures;
  const options: EngineOption[] = search(
    timetable,
    from,
    to,
    date,
    startTimeSec,
    MAX_OPTIONS,
  );

  if (options.length === 0 && walkSec !== null) {
    const minutes = Math.max(1, Math.round(walkSec / 60));
    return error(`It is quicker to walk there: about ${minutes} min.`, 404);
  }

  if (options.length === 0) {
    return error(
      `Nothing goes from ${origin} to ${destination} around this time. Try another time or a stop nearby.`,
      404,
    );
  }

  const result: RouteSearchResult = {
    origin,
    destination,
    date: toIsoDate(date),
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
