import type {
  RouteSearchProblem,
  RouteSearchRequest,
  RouteSearchResult,
} from "@catch-it/core";

const ROUTE_SEARCH_PATH = "/api/route-search";

export class RouteSearchError extends Error {
  readonly problem: RouteSearchProblem;

  constructor(problem: RouteSearchProblem) {
    super(problem.code);
    this.name = "RouteSearchError";
    this.problem = problem;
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
    throw new RouteSearchError({ code: "offline" });
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload) {
    throw new RouteSearchError(
      typeof payload?.error?.code === "string"
        ? payload.error
        : { code: "failed" },
    );
  }

  return payload as RouteSearchResult;
}
