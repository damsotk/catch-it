import type { RouteSearchRequest, RouteSearchResult } from "@catch-it/core";

const ROUTE_SEARCH_PATH = "/api/route-search";

const OFFLINE_MESSAGE =
  "The server could not be reached. Check your connection and try again.";
const FAILURE_MESSAGE =
  "Something went wrong on our side. Try again in a moment.";

export class RouteSearchError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "RouteSearchError";
    this.status = status;
  }
}

export type SearchRoutesOptions = {
  baseUrl?: string;
  signal?: AbortSignal;
};

export async function searchRoutes(
  request: RouteSearchRequest,
  { baseUrl = "", signal }: SearchRoutesOptions = {},
): Promise<RouteSearchResult> {
  const response = await fetch(`${baseUrl}${ROUTE_SEARCH_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  }).catch((cause) => {
    if (signal?.aborted) throw cause;
    throw new RouteSearchError(OFFLINE_MESSAGE, 0);
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload) {
    const message =
      typeof payload?.error === "string"
        ? payload.error
        : FAILURE_MESSAGE;
    throw new RouteSearchError(message, response.status);
  }

  return payload as RouteSearchResult;
}
