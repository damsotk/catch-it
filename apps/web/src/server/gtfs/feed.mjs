import { existsSync } from "node:fs";
import path from "node:path";
import { readCsv } from "./csv.mjs";
import { openZipEntry } from "./zip.mjs";

export const FEED_FILE = "PID_GTFS.zip";

// Bump the version whenever the shape of the prepared data changes, so files
// built by older code are never read.
export const TIMETABLE_FILE = "timetable-v1.bin";
export const STOPS_FILE = "stops-v1.json";

export function findDataFile(name) {
  const candidates = [
    process.env.GTFS_DIR,
    path.resolve(process.cwd(), "data/gtfs"),
    path.resolve(process.cwd(), "../../data/gtfs"),
  ]
    .filter(Boolean)
    .map((dir) => path.join(dir, name));

  const found = candidates.find((file) => existsSync(file));
  if (found) return found;

  throw new Error(
    "Timetable data not found. Looked for:\n" +
      candidates.map((file) => "  " + file).join("\n") +
      '\nRun "pnpm gtfs:update" to prepare it.',
  );
}

export async function readFeedFile(feedPath, name, onRow) {
  await readCsv(await openZipEntry(feedPath, name), onRow);
}

export async function loadFeedDates(feedPath) {
  let dates = { start: null, end: null };

  await readFeedFile(feedPath, "feed_info.txt", (row) => {
    dates = {
      start: Number(row.feed_start_date) || null,
      end: Number(row.feed_end_date) || null,
    };
  });

  return dates;
}
