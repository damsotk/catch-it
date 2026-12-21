import { useCallback, useEffect, useRef, useState } from "react";
import { searchRoutes } from "@catch-it/api-client";
import type { RouteSearchRequest, RouteSearchResult } from "@catch-it/core";
import { locate } from "@/lib/locate";
import { isMyLocation } from "../utils/myLocation";

export type RouteSearchStatus = "idle" | "loading" | "success" | "error";

async function withLocation(
  request: RouteSearchRequest,
): Promise<RouteSearchRequest> {
  const fromMe = isMyLocation(request.origin);
  const toMe = isMyLocation(request.destination);
  if (!fromMe && !toMe) return request;

  const position = await locate();
  return {
    ...request,
    ...(fromMe && { originLocation: position }),
    ...(toMe && { destinationLocation: position }),
  };
}

export function useRouteSearch(onFound: (request: RouteSearchRequest) => void) {
  const [status, setStatus] = useState<RouteSearchStatus>("idle");
  const [result, setResult] = useState<RouteSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => () => inFlight.current?.abort(), []);

  const search = useCallback(
    async (request: RouteSearchRequest) => {
      inFlight.current?.abort();

      const controller = new AbortController();
      inFlight.current = controller;

      setStatus("loading");
      setError(null);

      try {
        const located = await withLocation(request);
        if (controller.signal.aborted) return;

        const next = await searchRoutes(located, { signal: controller.signal });
        if (controller.signal.aborted) return;

        setResult(next);
        setStatus("success");
        onFound(request);
      } catch (cause) {
        if (controller.signal.aborted) return;

        setResult(null);
        setError(
          cause instanceof Error ? cause.message : "Route search failed.",
        );
        setStatus("error");
      }
    },
    [onFound],
  );

  const reset = useCallback(() => {
    inFlight.current?.abort();
    setStatus("idle");
    setResult(null);
    setError(null);
  }, []);

  return { status, result, error, search, reset };
}
