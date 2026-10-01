import { useEffect, useState } from "react";
import { fetchStops } from "@catch-it/api-client";
import type { StopsResult } from "@catch-it/core";

let stopsRequest: Promise<StopsResult> | null = null;

function loadStops() {
  stopsRequest ??= fetchStops().catch((cause) => {
    stopsRequest = null;
    throw cause;
  });
  return stopsRequest;
}

export function useStops() {
  const [data, setData] = useState<StopsResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadStops()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((cause) => {
        if (!cancelled) console.error(cause);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return data;
}
