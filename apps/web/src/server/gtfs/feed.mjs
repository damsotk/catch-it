import { existsSync } from "node:fs";
import path from "node:path";
import { readCsv } from "./csv.mjs";
import { openZipEntry } from "./zip.mjs";

export const FEED_FILE_NAME = "PID_GTFS.zip";

function findFeed() {
  const candidates = [
    process.env.GTFS_DIR,
    path.resolve(process.cwd(), "data/gtfs"),
    path.resolve(process.cwd(), "../../data/gtfs"),
  ]
    .filter(Boolean)
    .map((dir) => path.join(dir, FEED_FILE_NAME));

  const found = candidates.find((file) => existsSync(file));
  if (found) return found;

  throw new Error(
    "GTFS feed not found. Looked for:\n" +
      candidates.map((file) => "  " + file).join("\n") +
      '\nRun "pnpm gtfs:update" to download it.',
  );
}

export async function readFeedFile(name, onRow, feedPath = findFeed()) {
  await readCsv(await openZipEntry(feedPath, name), onRow);
}

export async function loadFeedEndDate(feedPath) {
  let endDate = null;

  await readFeedFile(
    "feed_info.txt",
    (row) => {
      if (row.feed_end_date) endDate = Number(row.feed_end_date);
    },
    feedPath,
  );

  return endDate;
}
