import { FIXED_POINT, NO_DISTANCE } from "./timetable.mjs";
import { loadFeedDates, readFeedFile } from "./feed.mjs";
import {
  addDays,
  fromDateNum,
  timeToSeconds,
  toDateNum,
} from "./pragueTime.mjs";

const WEEKDAY_COLUMNS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const toFixedPoint = (value) => Math.round(Number(value) * FIXED_POINT);
const toDistance = (value) =>
  value === "" ? NO_DISTANCE : toFixedPoint(value);

async function loadStops(feedPath) {
  const stops = [];
  const entrances = [];

  await readFeedFile(feedPath, "stops.txt", (row) => {
    const lat = Number(row.stop_lat);
    const lon = Number(row.stop_lon);

    if (row.location_type === "2") {
      entrances.push({
        id: row.stop_id,
        code: row.stop_name,
        lat,
        lon,
        stationId: row.parent_station,
      });
      return;
    }

    stops.push({
      id: row.stop_id,
      name: row.stop_name,
      lat,
      lon,
      nodeId: row.asw_node_id || row.stop_id,
      stationId: row.parent_station || null,
    });
  });

  return { stops, entrances };
}

async function loadRoutes(feedPath) {
  const routes = [];

  await readFeedFile(feedPath, "routes.txt", (row) => {
    routes.push({
      id: row.route_id,
      shortName: row.route_short_name,
      longName: row.route_long_name,
      type: Number(row.route_type),
      color: row.route_color || null,
    });
  });

  return routes;
}

// For every date of the feed, flags the services that run on it.
async function loadServices(feedPath, { start, end }) {
  const indexById = new Map();
  const rules = [];
  const exceptions = [];

  const indexOf = (id) => {
    if (!indexById.has(id)) indexById.set(id, indexById.size);
    return indexById.get(id);
  };

  await readFeedFile(feedPath, "calendar.txt", (row) => {
    rules.push({
      service: indexOf(row.service_id),
      start: Number(row.start_date),
      end: Number(row.end_date),
      weekdays: WEEKDAY_COLUMNS.map((column) => row[column] === "1"),
    });
  });

  await readFeedFile(feedPath, "calendar_dates.txt", (row) => {
    exceptions.push({
      service: indexOf(row.service_id),
      date: Number(row.date),
      runs: row.exception_type === "1",
    });
  });

  const runsByDate = new Map();

  for (
    let date = fromDateNum(start);
    toDateNum(date) <= end;
    date = addDays(date, 1)
  ) {
    const dateNum = toDateNum(date);
    const runs = new Uint8Array(indexById.size);

    for (const rule of rules) {
      if (dateNum < rule.start || dateNum > rule.end) continue;
      if (rule.weekdays[date.getDay()]) runs[rule.service] = 1;
    }
    for (const exception of exceptions) {
      if (exception.date === dateNum) {
        runs[exception.service] = exception.runs ? 1 : 0;
      }
    }

    runsByDate.set(dateNum, runs);
  }

  return { indexById, runsByDate };
}

async function loadTrips(feedPath, services, stopIndexById) {
  const trips = new Map();

  await readFeedFile(feedPath, "trips.txt", (row) => {
    trips.set(row.trip_id, {
      service: services.indexById.get(row.service_id),
      routeId: row.route_id,
      headsign: row.trip_headsign || null,
      shapeId: row.shape_id || null,
      calls: [],
    });
  });

  await readFeedFile(feedPath, "stop_times.txt", (row) => {
    trips.get(row.trip_id)?.calls.push({
      stop: stopIndexById.get(row.stop_id),
      seq: Number(row.stop_sequence),
      arr: timeToSeconds(row.arrival_time),
      dep: timeToSeconds(row.departure_time),
      dist: toDistance(row.shape_dist_traveled),
    });
  });

  for (const trip of trips.values()) trip.calls.sort((a, b) => a.seq - b.seq);

  return [...trips.values()].filter(
    (trip) => trip.service !== undefined && trip.calls.length > 1,
  );
}

const neverOvertakes = (later, earlier) =>
  later.calls.every(
    (call, i) =>
      call.dep >= earlier.calls[i].dep && call.arr >= earlier.calls[i].arr,
  );

// A pattern is a set of trips that share their route, stops and shape and never
// overtake each other. That lets the search binary-search departures and look
// only at the first trip it can catch.
function groupIntoPatterns(trips) {
  const similar = new Map();

  for (const trip of trips) {
    const key = [
      trip.routeId,
      trip.headsign,
      trip.shapeId,
      ...trip.calls.map((call) => `${call.stop}:${call.dist}`),
    ].join("|");
    const group = similar.get(key);
    if (group) group.push(trip);
    else similar.set(key, [trip]);
  }

  const patterns = [];

  for (const group of similar.values()) {
    group.sort((a, b) => a.calls[0].dep - b.calls[0].dep);

    const lanes = [];
    for (const trip of group) {
      const lane = lanes.find((trips) => neverOvertakes(trip, trips.at(-1)));
      if (lane) lane.push(trip);
      else lanes.push([trip]);
    }
    patterns.push(...lanes);
  }

  return patterns;
}

function packPatterns(patterns) {
  const sum = (pick) =>
    patterns.reduce((total, trips) => total + pick(trips), 0);
  const callCount = sum((trips) => trips[0].calls.length);
  const tripCount = sum((trips) => trips.length);
  const timeCount = sum((trips) => trips.length * trips[0].calls.length);

  const packed = {
    info: [],
    // Pattern p owns calls callStart[p]..callStart[p + 1], and likewise trips.
    callStart: new Int32Array(patterns.length + 1),
    callStop: new Int32Array(callCount),
    callDist: new Int32Array(callCount),
    tripStart: new Int32Array(patterns.length + 1),
    tripService: new Int32Array(tripCount),
    // Trip t of a pattern has its times at timeStart[t]..timeStart[t] + calls.
    timeStart: new Int32Array(tripCount),
    arr: new Int32Array(timeCount),
    dep: new Int32Array(timeCount),
  };

  let call = 0;
  let trip = 0;
  let time = 0;

  patterns.forEach((trips, p) => {
    const { routeId, headsign, shapeId, calls } = trips[0];
    packed.info.push({ routeId, headsign, shapeId });

    for (const { stop, dist } of calls) {
      packed.callStop[call] = stop;
      packed.callDist[call] = dist;
      call += 1;
    }

    for (const { service, calls: times } of trips) {
      packed.tripService[trip] = service;
      packed.timeStart[trip] = time;
      trip += 1;

      for (const { arr, dep } of times) {
        packed.arr[time] = arr;
        packed.dep[time] = dep;
        time += 1;
      }
    }

    packed.callStart[p + 1] = call;
    packed.tripStart[p + 1] = trip;
  });

  return packed;
}

async function loadShapes(feedPath, neededIds) {
  const pointsById = new Map();

  await readFeedFile(feedPath, "shapes.txt", (row) => {
    if (!neededIds.has(row.shape_id)) return;

    const point = {
      seq: Number(row.shape_pt_sequence),
      lat: toFixedPoint(row.shape_pt_lat),
      lon: toFixedPoint(row.shape_pt_lon),
      dist: toDistance(row.shape_dist_traveled),
    };
    const points = pointsById.get(row.shape_id);
    if (points) points.push(point);
    else pointsById.set(row.shape_id, [point]);
  });

  let total = 0;
  for (const points of pointsById.values()) total += points.length;

  const shapes = {
    rangeById: new Map(),
    lat: new Int32Array(total),
    lon: new Int32Array(total),
    dist: new Int32Array(total),
  };

  let at = 0;
  for (const [id, points] of pointsById) {
    points.sort((a, b) => a.seq - b.seq);
    shapes.rangeById.set(id, [at, at + points.length]);

    for (const { lat, lon, dist } of points) {
      shapes.lat[at] = lat;
      shapes.lon[at] = lon;
      shapes.dist[at] = dist;
      at += 1;
    }
  }

  return shapes;
}

// Turns the ~260 MB of feed text into compact arrays covering every day of the
// feed. This takes a while, so it runs at build time (scripts/update-gtfs.mjs).
export async function buildTimetable(feedPath) {
  const feedDates = await loadFeedDates(feedPath);

  const [{ stops, entrances }, routes, services] = await Promise.all([
    loadStops(feedPath),
    loadRoutes(feedPath),
    loadServices(feedPath, feedDates),
  ]);

  const stopIndexById = new Map(stops.map((stop, index) => [stop.id, index]));
  const trips = await loadTrips(feedPath, services, stopIndexById);
  const shapeIds = new Set(trips.map((trip) => trip.shapeId));

  return {
    feedEndDate: feedDates.end,
    stops,
    entrances,
    routes,
    runsByDate: services.runsByDate,
    patterns: packPatterns(groupIntoPatterns(trips)),
    shapes: await loadShapes(feedPath, shapeIds),
  };
}
