import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { CRON_SECRET, GTFS_DEPLOY_HOOK_URL } = process.env;

  if (!CRON_SECRET || !GTFS_DEPLOY_HOOK_URL) {
    return NextResponse.json(
      { error: "CRON_SECRET or GTFS_DEPLOY_HOOK_URL is not set." },
      { status: 500 },
    );
  }

  if (request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const response = await fetch(GTFS_DEPLOY_HOOK_URL, { method: "POST" });
  if (!response.ok) {
    return NextResponse.json(
      { error: `Deploy hook replied ${response.status}.` },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
