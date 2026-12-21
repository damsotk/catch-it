import { readFile } from "node:fs/promises";
import { findDataFile, STOPS_FILE } from "@/server/gtfs/feed.mjs";

export const runtime = "nodejs";

export async function GET() {
  return new Response(await readFile(findDataFile(STOPS_FILE), "utf8"), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
  });
}
