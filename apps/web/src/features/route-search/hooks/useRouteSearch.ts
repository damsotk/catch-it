import { useCallback, useEffect, useRef, useState } from "react";
import { RouteSearchError, searchRoutes } from "@catch-it/api-client";
import type {
  RouteSearchProblem,
  RouteSearchRequest,
  RouteSearchResult,
} from "@catch-it/core";
import { locate, LocateError } from "@/lib/locate";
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
  const [problem, setProblem] = useState<RouteSearchProblem | null>(null);

  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => () => inFlight.current?.abort(), []);

  const search = useCallback(
    async (request: RouteSearchRequest) => {
      inFlight.current?.abort();

      const controller = new AbortController();
      inFlight.current = controller;

      setStatus("loading");
      setProblem(null);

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
        setProblem(
          cause instanceof RouteSearchError || cause instanceof LocateError
            ? cause.problem
            : { code: "failed" },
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
    setProblem(null);
  }, []);

  return { status, result, problem, search, reset };
}
