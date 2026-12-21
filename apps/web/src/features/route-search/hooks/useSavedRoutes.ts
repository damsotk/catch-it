import { useCallback, useMemo } from "react";
import { useStoredText } from "@/lib/useStoredText";
import {
  parseSavedRoutes,
  rememberRoute,
  toggleFavorite,
} from "../utils/savedRoutes";

const STORAGE_KEY = "catch-it:routes";

export function useSavedRoutes() {
  const [stored, update] = useStoredText(STORAGE_KEY);
  const routes = useMemo(() => parseSavedRoutes(stored), [stored]);

  const change = useCallback(
    (apply: typeof rememberRoute) =>
      (ends: { origin: string; destination: string }) =>
        update((current) =>
          JSON.stringify(
            apply(parseSavedRoutes(current), {
              origin: ends.origin,
              destination: ends.destination,
            }),
          ),
        ),
    [update],
  );

  const remember = useMemo(() => change(rememberRoute), [change]);
  const toggle = useMemo(() => change(toggleFavorite), [change]);

  return { routes, remember, toggleFavorite: toggle };
}

export type SavedRoutesState = ReturnType<typeof useSavedRoutes>;
