import { readFile } from "node:fs/promises";
import { deserialize } from "node:v8";
import { findDataFile, TIMETABLE_FILE } from "./feed.mjs";

// Coordinates and distances are stored as integers with this precision, which
// is exactly the one the feed uses.
export const FIXED_POINT = 1e6;
export const NO_DISTANCE = -1;

function groupIndexes(items, keyOf) {
  const groups = new Map();
  items.forEach((item, index) => {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group) group.push(index);
    else groups.set(key, [index]);
  });
  return groups;
}

// For every stop, the [pattern, position] pairs that call there.
function indexCalls({ callStart, callStop }, stopCount) {
  const callsByStop = Array.from({ length: stopCount }, () => []);

  for (let p = 0; p < callStart.length - 1; p += 1) {
    for (let call = callStart[p]; call < callStart[p + 1]; call += 1) {
      callsByStop[callStop[call]].push([p, call - callStart[p]]);
    }
  }

  return callsByStop;
}

async function loadTimetable() {
  const startedAt = Date.now();
  const data = deserialize(await readFile(findDataFile(TIMETABLE_FILE)));

  const entrancesByStation = new Map();
  for (const [stationId, indexes] of groupIndexes(
    data.entrances,
    (entrance) => entrance.stationId,
  )) {
    entrancesByStation.set(
      stationId,
      indexes.map((index) => data.entrances[index]),
    );
  }

  return {
    ...data,
    routes: new Map(data.routes.map((route) => [route.id, route])),
    entrancesByStation,
    stopsByNode: groupIndexes(data.stops, (stop) => stop.nodeId),
    callsByStop: indexCalls(data.patterns, data.stops.length),
    tripsByDate: new Map(),
    loadMs: Date.now() - startedAt,
  };
}

let cached = null;

export function getTimetable() {
  if (!cached) {
    const promise = loadTimetable();
    cached = promise;

    promise.catch(() => {
      if (cached === promise) cached = null;
    });
  }

  return cached;
}

// Trips running on a date, grouped by pattern: pattern p owns
// trips[start[p]..start[p + 1]], in departure order.
export function tripsOnDate(timetable, dateNum) {
  const { patterns, runsByDate, tripsByDate } = timetable;

  let active = tripsByDate.get(dateNum);
  if (active) return active;

  const runs = runsByDate.get(dateNum);
  if (!runs) return null;

  const { tripStart, tripService } = patterns;
  const trips = [];
  const start = new Int32Array(tripStart.length);

  for (let p = 0; p < tripStart.length - 1; p += 1) {
    for (let trip = tripStart[p]; trip < tripStart[p + 1]; trip += 1) {
      if (runs[tripService[trip]]) trips.push(trip);
    }
    start[p + 1] = trips.length;
  }

  active = { trips: Int32Array.from(trips), start };
  tripsByDate.set(dateNum, active);
  return active;
}

export function sliceShape({ shapes }, shapeId, fromDist, toDist) {
  const range = shapes.rangeById.get(shapeId);
  if (!range || fromDist === NO_DISTANCE || toDist === NO_DISTANCE) return null;

  const from = Math.min(fromDist, toDist) - 1;
  const to = Math.max(fromDist, toDist) + 1;
  const slice = [];

  for (let i = range[0]; i < range[1]; i += 1) {
    const dist = shapes.dist[i];
    if (dist === NO_DISTANCE || dist < from || dist > to) continue;
    slice.push([shapes.lon[i] / FIXED_POINT, shapes.lat[i] / FIXED_POINT]);
  }

  return slice.length < 2 ? null : slice;
}

export function normalizeStopName(value) {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

const WALK_SPEED_MPS = 1.25;
// Streets are longer than the straight line between two points.
const WALK_DETOUR = 1.3;
const COMFORTABLE_WALK_M = 1000;
const LONGEST_WALK_M = 4000;
const MAX_FAR_STOPS = 5;
const METERS_PER_DEGREE = 111_320;

export function placeFromStops(stopIndexes) {
  return {
    walks: new Map(stopIndexes.map((stop) => [stop, 0])),
    location: null,
  };
}

// Every stop within a comfortable walk, or just the nearest few further out.
export function placeFromLocation({ stops, callsByStop }, name, { lat, lon }) {
  const lonScale = Math.cos((lat * Math.PI) / 180);

  const nearby = stops
    .map((stop, index) => ({
      index,
      meters:
        Math.hypot((stop.lon - lon) * lonScale, stop.lat - lat) *
        METERS_PER_DEGREE,
    }))
    .filter(
      ({ index, meters }) =>
        meters <= LONGEST_WALK_M && callsByStop[index].length > 0,
    )
    .sort((a, b) => a.meters - b.meters);

  const comfortable = nearby.filter(
    ({ meters }) => meters <= COMFORTABLE_WALK_M,
  );
  const reachable =
    comfortable.length > 0 ? comfortable : nearby.slice(0, MAX_FAR_STOPS);

  return {
    walks: new Map(
      reachable.map(({ index, meters }) => [
        index,
        Math.round((meters * WALK_DETOUR) / WALK_SPEED_MPS),
      ]),
    ),
    location: {
      id: "my-location",
      name,
      lat,
      lon,
      nodeId: "",
      stationId: null,
    },
  };
}

export function findStopsByName({ stops }, query) {
  const needle = normalizeStopName(query.trim());
  if (!needle) return [];

  return stops.flatMap((stop, index) =>
    normalizeStopName(stop.name) === needle ? index : [],
  );
}
