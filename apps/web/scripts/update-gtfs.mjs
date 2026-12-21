import { existsSync } from "node:fs";
import { mkdir, rename, rm, stat, utimes, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { FEED_FILE_NAME, loadFeedEndDate } from "../src/server/gtfs/feed.mjs";
import { pragueNow, toDateNum } from "../src/server/gtfs/pragueTime.mjs";

const FEED_URL = "https://data.pid.cz/PID_GTFS.zip";
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 5_000;
const TIMEOUT_MS = 120_000;

const feedDir =
  process.env.GTFS_DIR ??
  path.resolve(import.meta.dirname, "../../../data/gtfs");
const feedPath = path.join(feedDir, FEED_FILE_NAME);
const partPath = `${feedPath}.part`;

async function assertUsable(filePath) {
  const endDate = await loadFeedEndDate(filePath);
  if (endDate === null || endDate < toDateNum(pragueNow())) {
    throw new Error(`The feed is only valid until ${endDate}.`);
  }
  return endDate;
}

// The file keeps the server's Last-Modified as its mtime, so the next run can
// ask for the feed only if it has changed since.
async function download() {
  const headers = existsSync(feedPath)
    ? { "If-Modified-Since": (await stat(feedPath)).mtime.toUTCString() }
    : {};

  const response = await fetch(FEED_URL, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 304) return false;
  if (!response.ok) throw new Error(`data.pid.cz replied ${response.status}.`);

  const body = Buffer.from(await response.arrayBuffer());
  await mkdir(feedDir, { recursive: true });
  await writeFile(partPath, body);
  await assertUsable(partPath);

  const modified = new Date(response.headers.get("last-modified") ?? Date.now());
  await utimes(partPath, modified, modified);
  await rename(partPath, feedPath);
  return true;
}

async function downloadWithRetries() {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await download();
    } catch (cause) {
      await rm(partPath, { force: true });
      if (attempt === ATTEMPTS) throw cause;
      console.warn(`GTFS: attempt ${attempt} failed (${cause.message})`);
      await sleep(RETRY_DELAY_MS);
    }
  }
}

try {
  const updated = await downloadWithRetries();
  const endDate = await assertUsable(feedPath);
  console.log(
    `GTFS: ${updated ? "downloaded a new feed" : "already up to date"}, valid until ${endDate}`,
  );
} catch (cause) {
  // An older feed that still covers today is good enough to keep working.
  // Without one the build must fail, which keeps the previous deployment live.
  const endDate = await assertUsable(feedPath).catch(() => null);
  if (endDate === null) {
    console.error(`GTFS: update failed, no usable feed (${cause.message})`);
    process.exit(1);
  }
  console.warn(
    `GTFS: update failed (${cause.message}), keeping the feed valid until ${endDate}`,
  );
}
