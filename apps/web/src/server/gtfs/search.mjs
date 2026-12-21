import { addDays, toDateNum } from "./pragueTime.mjs";
import { tripsOnDate } from "./timetable.mjs";

const DAY_SEC = 24 * 3600;

const TRANSFER_BUFFER_SEC = 120;

const MAX_LEGS = 32;
const MAX_ROUNDS = 4;
const MAX_JOURNEY_SEC = 3 * 3600;

// With nothing to catch now, look this far ahead for the first connection.
const MAX_WAIT_SEC = 6 * 3600;
const WAIT_STEP_SEC = 3600;

const MAX_SEARCHES = 60;

const ARRIVAL_WINDOWS_SEC = [1.5 * 3600, 3 * 3600, 6 * 3600, 12 * 3600];
const ENOUGH_ARRIVALS = 5;
const MAX_ARRIVAL_SEARCHES = 200;

function reconstructPath(reached, destination, timetable) {
  const { patterns, routes, stops } = timetable;
  const legs = [];

  let current = destination;

  for (let step = 0; step < MAX_LEGS; step += 1) {
    const entry = reached.get(current);
    if (!entry || entry.boardStop === null) break;

    const from = stops[entry.boardStop];
    const to = stops[current];

    if (entry.pattern === null) {
      legs.unshift(walkLeg(from, to, entry.boardTime, entry.time));
    } else {
      const { routeId, headsign, shapeId } = patterns.info[entry.pattern];
      const route = routes.get(routeId);
      const firstCall = patterns.callStart[entry.pattern];
      const boardCall = firstCall + entry.boardPosition;
      const alightCall = firstCall + entry.alightPosition;

      legs.unshift({
        transfer: false,
        boardStopName: from.name,
        boardTime: entry.boardTime,
        alightStopName: to.name,
        alightTime: entry.time,
        routeName: route?.shortName || route?.longName || null,
        routeColor: route?.color ?? null,
        headsign,
        stops: Array.from(
          patterns.callStop.subarray(boardCall, alightCall + 1),
          (stop) => stops[stop],
        ),
        shapeId,
        boardDist: patterns.callDist[boardCall],
        alightDist: patterns.callDist[alightCall],
      });
    }

    current = entry.boardStop;
  }

  return { legs, originStop: current };
}

function walkLeg(from, to, boardTime, alightTime) {
  return {
    transfer: true,
    routeName: null,
    routeColor: null,
    headsign: null,
    boardStopName: from.name,
    boardTime,
    alightStopName: to.name,
    alightTime,
    stops: [from, to],
    shapeId: null,
    boardDist: null,
    alightDist: null,
  };
}

// Index of the first trip in trips[from..to) leaving `position` at `time` or
// later. Trips of a pattern never overtake, so departures are sorted.
function firstCatchable({ timeStart, dep }, trips, from, to, position, time) {
  let low = from;
  let high = to;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (dep[timeStart[trips[middle]] + position] < time) low = middle + 1;
    else high = middle;
  }
  return low;
}

// `origin` and `destination` are places: the stops they can be entered through,
// each with the seconds it takes to walk there.
function searchRoute(
  timetable,
  services,
  origin,
  destination,
  startTime,
  arriveBy,
) {
  const { stops, stopsByNode, callsByStop, patterns } = timetable;
  const { callStart, callStop, timeStart, arr, dep } = patterns;

  const reached = new Map();
  for (const [stop, walk] of origin.walks) {
    reached.set(stop, { time: startTime + walk, boardStop: null });
  }

  // Exclusive, hence the extra second to allow arriving right on time.
  let bestArrival = Math.min(startTime + MAX_JOURNEY_SEC, arriveBy + 1);
  let frontier = new Set(origin.walks.keys());

  for (let round = 0; round < MAX_ROUNDS && frontier.size > 0; round += 1) {
    const updates = new Map();

    const consider = (stop, candidate) => {
      if (candidate.time >= bestArrival) return;
      if (reached.get(stop)?.time <= candidate.time) return;
      if (updates.get(stop)?.time <= candidate.time) return;

      updates.set(stop, candidate);
      const walk = destination.walks.get(stop);
      if (walk !== undefined) {
        bestArrival = Math.min(bestArrival, candidate.time + walk);
      }
    };

    // Each pattern is ridden once, from the first frontier stop on its way.
    const firstPosition = new Map();
    for (const stop of frontier) {
      for (const [pattern, position] of callsByStop[stop]) {
        const known = firstPosition.get(pattern);
        if (known === undefined || position < known) {
          firstPosition.set(pattern, position);
        }
      }
    }

    for (const [pattern, first] of firstPosition) {
      const calls = callStart[pattern + 1] - callStart[pattern];

      for (const { trips, start, offset } of services) {
        const from = start[pattern];
        const to = start[pattern + 1];
        if (from === to) continue;

        let ridden = to;
        let boardPosition = -1;

        for (let position = first; position < calls; position += 1) {
          const stop = callStop[callStart[pattern] + position];

          if (ridden < to) {
            const times = timeStart[trips[ridden]];
            consider(stop, {
              time: arr[times + position] + offset,
              pattern,
              boardStop: callStop[callStart[pattern] + boardPosition],
              boardTime: dep[times + boardPosition] + offset,
              boardPosition,
              alightPosition: position,
            });
          }

          if (!frontier.has(stop)) continue;

          const earliest = firstCatchable(
            patterns,
            trips,
            from,
            ridden,
            position,
            reached.get(stop).time - offset,
          );
          if (earliest < ridden) {
            ridden = earliest;
            boardPosition = position;
          }
        }
      }
    }

    for (const [stop, update] of [...updates]) {
      for (const sibling of stopsByNode.get(stops[stop].nodeId)) {
        if (sibling === stop) continue;
        consider(sibling, {
          time: update.time + TRANSFER_BUFFER_SEC,
          pattern: null,
          boardStop: stop,
          boardTime: update.time,
        });
      }
    }

    frontier = new Set();
    for (const [stop, update] of updates) {
      reached.set(stop, update);
      if (update.time < bestArrival) frontier.add(stop);
    }
  }

  let best = null;
  let arrival = Infinity;
  for (const [stop, walk] of destination.walks) {
    const time = reached.get(stop)?.time + walk;
    if (time < arrival) {
      best = stop;
      arrival = time;
    }
  }
  if (best === null) return null;

  const { legs, originStop } = reconstructPath(reached, best, timetable);
  if (legs.length === 0) return null;

  if (origin.location) {
    const { boardTime } = legs[0];
    legs.unshift(
      walkLeg(
        origin.location,
        stops[originStop],
        boardTime - origin.walks.get(originStop),
        boardTime,
      ),
    );
  }
  if (destination.location) {
    legs.push(
      walkLeg(
        stops[best],
        destination.location,
        arrival - destination.walks.get(best),
        arrival,
      ),
    );
  }

  return legs;
}

// Seconds it takes to get there on foot, or null when it is too far to walk.
export function walkBetween(origin, destination) {
  let best = null;
  for (const [stop, walk] of origin.walks) {
    const rest = destination.walks.get(stop);
    if (rest === undefined) continue;
    if (best === null || walk + rest < best) best = walk + rest;
  }
  return best;
}

// Night trips belong to the day they started on ("24:40" is 0:40 the next
// morning), so a search also needs the neighbouring days, shifted to its clock.
function servicesAround(timetable, date) {
  return [-1, 0, 1].flatMap((days) => {
    const active = tripsOnDate(timetable, toDateNum(addDays(date, days)));
    return active ? { ...active, offset: days * DAY_SEC } : [];
  });
}

function summarize(legs) {
  const rides = legs.filter((leg) => !leg.transfer).length;

  return {
    legs,
    departTimeSec: legs[0].boardTime,
    arriveTimeSec: legs[legs.length - 1].alightTime,
    durationSec: legs[legs.length - 1].alightTime - legs[0].boardTime,
    transfers: Math.max(0, rides - 1),
  };
}

function markFastest(options) {
  let fastest = 0;
  for (let i = 1; i < options.length; i += 1) {
    if (options[i].durationSec < options[fastest].durationSec) fastest = i;
  }

  return options.map((option, index) => ({
    ...option,
    isFastest: index === fastest,
  }));
}

// Connections in departure order, leaving from `startTime` on and arriving by
// `arriveBy`.
function collectOptions(
  timetable,
  services,
  origin,
  destination,
  { startTime, arriveBy = Infinity, maxOptions, maxSearches },
) {
  const canWalk = walkBetween(origin, destination) !== null;
  const options = [];
  let departAfter = startTime;
  let waitUntil = departAfter + MAX_WAIT_SEC;

  for (let i = 0; i < maxSearches && options.length < maxOptions; i += 1) {
    const legs = searchRoute(
      timetable,
      services,
      origin,
      destination,
      departAfter,
      arriveBy,
    );

    if (!legs) {
      // Leaving even later cannot help when the deadline was the obstacle.
      if (canWalk || departAfter + MAX_JOURNEY_SEC >= arriveBy) break;
      departAfter += WAIT_STEP_SEC;
      if (departAfter > waitUntil) break;
      continue;
    }

    const option = summarize(legs);
    // Leaving later without arriving later makes the previous option pointless.
    if (options.at(-1)?.arriveTimeSec >= option.arriveTimeSec) options.pop();
    options.push(option);

    departAfter = option.departTimeSec + 1;
    waitUntil = departAfter + MAX_WAIT_SEC;
  }

  return options;
}

export function searchDepartures(
  timetable,
  origin,
  destination,
  date,
  startTime,
  maxOptions = 15,
) {
  const services = servicesAround(timetable, date);
  return markFastest(
    collectOptions(timetable, services, origin, destination, {
      startTime,
      maxOptions,
      maxSearches: MAX_SEARCHES,
    }),
  );
}

// Connections arriving by `arriveBy`, the latest departure first. The engine
// only searches forward, so it starts shortly before the deadline and looks
// further back while that yields too few.
export function searchArrivals(
  timetable,
  origin,
  destination,
  date,
  arriveBy,
  maxOptions = 15,
) {
  const services = servicesAround(timetable, date);
  let options = [];

  for (const window of ARRIVAL_WINDOWS_SEC) {
    options = collectOptions(timetable, services, origin, destination, {
      startTime: arriveBy - window,
      arriveBy,
      maxOptions: Infinity,
      maxSearches: MAX_ARRIVAL_SEARCHES,
    });
    if (options.length >= ENOUGH_ARRIVALS) break;
  }

  return markFastest(options.slice(-maxOptions).reverse());
}
