import { useMemo, useState, type KeyboardEvent } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import { buildStopNameIndex, findStopName, useStops } from "@/features/stops";
import { locate } from "@/lib/locate";
import { isMyLocation, MY_LOCATION } from "../utils/myLocation";
import {
  isComplete,
  NOW,
  toRequestTime,
  type RouteTime,
} from "../utils/routeTime";
import type { SavedRoute } from "../utils/savedRoutes";

export type RouteQuery = {
  origin: string;
  destination: string;
  when: RouteTime;
};

export type PlaceField = "origin" | "destination";

// Ways to fill a field besides typing; always offered under the stops.
export type PlaceAction = "location" | "map" | "saved";

const EMPTY_QUERY: RouteQuery = { origin: "", destination: "", when: NOW };

const isSameQuery = (a: RouteQuery, b: RouteQuery) =>
  a.origin === b.origin &&
  a.destination === b.destination &&
  a.when.mode === b.when.mode &&
  a.when.date === b.when.date &&
  a.when.time === b.when.time;

type UseRouteSearchFormOptions = {
  // The route on screen, if any; changing one of its ends finds a new one.
  found: Pick<RouteQuery, PlaceField> | null;
  hasSavedRoutes: boolean;
  onSearch: (request: RouteSearchRequest) => void;
  onReset: () => void;
};

export function useRouteSearchForm({
  found,
  hasSavedRoutes,
  onSearch,
  onReset,
}: UseRouteSearchFormOptions) {
  const stopsData = useStops();
  const stopIndex = useMemo(() => buildStopNameIndex(stopsData), [stopsData]);

  const [query, setQuery] = useState(EMPTY_QUERY);
  // The query behind the results on screen.
  const [searched, setSearched] = useState(EMPTY_QUERY);
  const [rejected, setRejected] = useState(false);
  // The field waiting for a stop to be picked on the map.
  const [picking, setPicking] = useState<PlaceField | null>(null);
  const [replaced, setReplaced] = useState<{
    field: PlaceField;
    name: string;
  } | null>(null);

  // Until the stop list has loaded there is nothing to check against; the
  // server only accepts exact names anyway.
  const resolvePlace = (value: string) => {
    if (isMyLocation(value)) return MY_LOCATION;
    return stopIndex.length > 0 ? findStopName(stopIndex, value) : value.trim();
  };

  const run = (next: RouteQuery) => {
    const origin = resolvePlace(next.origin);
    const destination = resolvePlace(next.destination);

    if (!origin || !destination) {
      setQuery(next);
      setRejected(true);
      return;
    }

    // Puts the on-screen keyboard away.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const resolved = { ...next, origin, destination };
    setQuery(resolved);
    setSearched(resolved);
    setRejected(false);
    onSearch({
      origin,
      destination,
      ...toRequestTime(next.when),
    });
  };

  const canSubmit =
    query.origin.trim() !== "" &&
    query.destination.trim() !== "" &&
    isComplete(query.when);

  const submit = () => {
    if (canSubmit) run(query);
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submit();
  };

  const swap = () => {
    const next = {
      ...query,
      origin: query.destination,
      destination: query.origin,
    };
    if (found && isComplete(next.when)) run(next);
    else setQuery(next);
  };

  // Picked on the map: once both ends are known there is nothing left to ask.
  const pickPlace = (field: PlaceField, name: string) => {
    const next = { ...query, [field]: name };
    setPicking(null);
    const ready =
      next.origin.trim() && next.destination.trim() && isComplete(next.when);
    if (ready) run(next);
    else setQuery(next);
  };

  const setPlace = (field: PlaceField, name: string) =>
    setQuery((current) => ({ ...current, [field]: name }));

  const choosePlace = (field: PlaceField, name: string) => {
    if (found) pickPlace(field, name);
    else setPlace(field, name);
  };

  // Touching an end of the route on screen means it has to change, so the
  // field starts empty. Leaving it empty brings the old end back.
  const startEditing = (field: PlaceField) => {
    const name = query[field];
    setPicking(null);
    if (!found || name === "" || name !== found[field]) return;
    setReplaced({ field, name });
    setPlace(field, "");
  };

  const stopEditing = () => {
    if (!replaced) return;
    const { field, name } = replaced;
    setReplaced(null);
    setQuery((current) =>
      current[field] === "" ? { ...current, [field]: name } : current,
    );
  };

  const actionsFor = (field: PlaceField): PlaceAction[] => {
    const other = field === "origin" ? query.destination : query.origin;
    return [
      ...(isMyLocation(other) ? [] : (["location"] as const)),
      "map",
      ...(hasSavedRoutes ? (["saved"] as const) : []),
    ];
  };

  // Back to the opening screen, where the saved routes are listed.
  const startOver = () => {
    setQuery(EMPTY_QUERY);
    setRejected(false);
    onReset();
  };

  const runAction = (field: PlaceField, action: PlaceAction) => {
    switch (action) {
      case "location":
        // Asks for permission right away; a refusal is reported by the search.
        locate().catch(() => {});
        choosePlace(field, MY_LOCATION);
        break;
      case "map":
        setPicking(field);
        break;
      case "saved":
        startOver();
    }
  };

  const runSaved = ({ origin, destination }: SavedRoute) =>
    run({ origin, destination, when: NOW });

  return {
    stopIndex,
    query,
    setPlace,
    choosePlace,
    startEditing,
    stopEditing,
    actionsFor,
    runAction,
    setWhen: (when: RouteTime) => setQuery({ ...query, when }),
    isInvalid: (field: PlaceField) => rejected && !resolvePlace(query[field]),
    canSubmit,
    // The results no longer answer what the fields ask for.
    isChanged: found !== null && !isSameQuery(query, searched),
    isAnswered: found !== null && isSameQuery(query, searched),
    run,
    runSaved,
    submit,
    submitOnEnter,
    swap,
    pickPlace,
    picking,
    cancelPicking: () => setPicking(null),
  };
}

export type RouteSearchFormState = ReturnType<typeof useRouteSearchForm>;
