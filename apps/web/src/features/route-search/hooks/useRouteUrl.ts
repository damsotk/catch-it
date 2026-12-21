import { useEffect, useEffectEvent } from "react";
import { parseRouteUrl } from "../utils/routeUrl";
import type { RouteQuery } from "./useRouteSearchForm";

export function useRouteFromUrl(run: (query: RouteQuery) => void) {
  const open = useEffectEvent(() => {
    const query = parseRouteUrl(window.location.search);
    if (!query) return;
    window.history.replaceState(null, "", window.location.pathname);
    run(query);
  });

  useEffect(() => {
    const timer = setTimeout(() => open());
    return () => clearTimeout(timer);
  }, []);
}
