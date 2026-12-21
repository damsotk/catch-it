import {
  pragueNow,
  secondsToTime,
  timeToSeconds,
  toDateNum,
  toDaySeconds,
} from "../src/server/gtfs/pragueTime.mjs";
import { searchDepartures } from "../src/server/gtfs/search.mjs";
import {
  findStopsByName,
  getTimetable,
  sliceShape,
} from "../src/server/gtfs/timetable.mjs";

const [origin, destination, time] = process.argv.slice(2);

if (!origin || !destination) {
  console.error(
    'Usage: node scripts/route-search.mjs "<origin>" "<destination>" [HH:MM]',
  );
  process.exit(1);
}

const timetable = await getTimetable();
console.log(
  `timetable valid until ${timetable.feedEndDate}, loaded in ${timetable.loadMs}ms`,
);

const origins = findStopsByName(timetable, origin);
const destinations = findStopsByName(timetable, destination);
console.log(
  `resolved: "${origin}" -> ${origins.length} stop(s), "${destination}" -> ${destinations.length} stop(s)`,
);

if (origins.length === 0 || destinations.length === 0) {
  console.error("No matching stops, nothing to search.");
  process.exit(1);
}

const now = pragueNow();
const startTimeSec = time ? timeToSeconds(`${time}:00`) : toDaySeconds(now);

const startedAt = Date.now();
const options = searchDepartures(
  timetable,
  origins,
  destinations,
  toDateNum(now),
  startTimeSec,
  15,
);
console.log(
  `search from ${secondsToTime(startTimeSec)}: ${options.length} option(s) in ${Date.now() - startedAt}ms\n`,
);

for (const option of options) {
  const minutes = Math.round(option.durationSec / 60);
  console.log(
    `${option.isFastest ? "*" : " "} ${secondsToTime(option.departTimeSec)} -> ${secondsToTime(option.arriveTimeSec)}  ${minutes} min, ${option.transfers} transfer(s)`,
  );

  for (const leg of option.legs) {
    if (leg.transfer) {
      console.log(
        `    walk   ${leg.boardStopName} -> ${leg.alightStopName} (${secondsToTime(leg.boardTime)})`,
      );
      continue;
    }

    const geometry = sliceShape(
      timetable,
      leg.shapeId,
      leg.boardDist,
      leg.alightDist,
    );

    console.log(
      `    ${String(leg.routeName).padEnd(6)} ${leg.boardStopName} (${secondsToTime(leg.boardTime)}) -> ${leg.alightStopName} (${secondsToTime(leg.alightTime)})` +
        `  ${leg.stops.length} stops, geometry: ${geometry ? `${geometry.length} pts` : "fallback"}`,
    );
  }

  console.log();
}
