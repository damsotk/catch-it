import { useEffect, useEffectEvent } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import { parseRouteUrl, toRouteUrl } from "../utils/routeUrl";
import type { RouteQuery } from "./useRouteSearchForm";

export const showInUrl = (request: RouteSearchRequest | null) =>
  window.history.replaceState(
    null,
    "",
    request ? toRouteUrl(request) : window.location.pathname,
  );

// Repeats the search from the link the page was opened with.
export function useRouteFromUrl(run: (query: RouteQuery) => void) {
  const open = useEffectEvent(() => {
    const query = parseRouteUrl(window.location.search);
    if (query) run(query);
  });

  useEffect(() => open(), []);
}
