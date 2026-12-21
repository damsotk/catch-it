import { useEffect, useEffectEvent } from "react";
import { parseRouteUrl } from "../utils/routeUrl";
import type { RouteQuery } from "./useRouteSearchForm";

// Runs the search from a shared link once. The address is cleaned right away,
// so reloading the page starts from the opening screen.
export function useRouteFromUrl(run: (query: RouteQuery) => void) {
  const open = useEffectEvent(() => {
    const query = parseRouteUrl(window.location.search);
    if (!query) return;
    window.history.replaceState(null, "", window.location.pathname);
    run(query);
  });

  useEffect(() => {
    // Strict Mode mounts twice; only the mount that stays may use up the link.
    const timer = setTimeout(() => open());
    return () => clearTimeout(timer);
  }, []);
}
