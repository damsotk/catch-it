import { useMemo, useState, type KeyboardEvent } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import { buildStopNameIndex, findStopName, useStops } from "@/features/stops";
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

const EMPTY_QUERY: RouteQuery = { origin: "", destination: "", when: NOW };

type UseRouteSearchFormOptions = {
  // Whether the form currently has results that a change should refresh.
  hasResults: boolean;
  onSearch: (request: RouteSearchRequest) => void;
  onReset: () => void;
};

export function useRouteSearchForm({
  hasResults,
  onSearch,
  onReset,
}: UseRouteSearchFormOptions) {
  const stopsData = useStops();
  const stopIndex = useMemo(() => buildStopNameIndex(stopsData), [stopsData]);

  const [query, setQuery] = useState(EMPTY_QUERY);
  const [rejected, setRejected] = useState(false);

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

    setQuery({ ...next, origin, destination });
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
    if (hasResults && isComplete(next.when)) run(next);
    else setQuery(next);
  };

  // Picked on the map: once both ends are known there is nothing left to ask.
  const pickPlace = (field: PlaceField, name: string) => {
    const next = { ...query, [field]: name };
    const ready =
      next.origin.trim() && next.destination.trim() && isComplete(next.when);
    if (ready) run(next);
    else setQuery(next);
  };

  const clear = (field: PlaceField) => {
    setQuery({ ...query, [field]: "" });
    onReset();
  };

  const runSaved = ({ origin, destination }: SavedRoute) =>
    run({ origin, destination, when: NOW });

  return {
    stopIndex,
    query,
    setOrigin: (origin: string) => setQuery({ ...query, origin }),
    setDestination: (destination: string) =>
      setQuery({ ...query, destination }),
    setWhen: (when: RouteTime) => setQuery({ ...query, when }),
    originInvalid: rejected && !resolvePlace(query.origin),
    destinationInvalid: rejected && !resolvePlace(query.destination),
    canSubmit,
    run,
    runSaved,
    submit,
    submitOnEnter,
    swap,
    pickPlace,
    clear,
  };
}

export type RouteSearchFormState = ReturnType<typeof useRouteSearchForm>;
