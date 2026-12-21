import { useCallback, useMemo, useState, type KeyboardEvent } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import { buildStopNameIndex, findStopName, useStops } from "@/features/stops";

export function useRouteSearchForm(
  onSubmit: (request: RouteSearchRequest) => void,
) {
  const stopsData = useStops();
  const stopIndex = useMemo(() => buildStopNameIndex(stopsData), [stopsData]);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departure, setDeparture] = useState("");
  const [rejected, setRejected] = useState(false);

  // Until the stop list has loaded there is nothing to check against; the
  // server only accepts exact names anyway.
  const canCheck = stopIndex.length > 0;
  const originStop = canCheck ? findStopName(stopIndex, origin) : origin.trim();
  const destinationStop = canCheck
    ? findStopName(stopIndex, destination)
    : destination.trim();

  const canSubmit = origin.trim() !== "" && destination.trim() !== "";

  const submit = useCallback(() => {
    if (!canSubmit) return;

    if (!originStop || !destinationStop) {
      setRejected(true);
      return;
    }

    setRejected(false);
    setOrigin(originStop);
    setDestination(destinationStop);
    onSubmit({
      origin: originStop,
      destination: destinationStop,
      ...(departure ? { time: departure } : {}),
    });
  }, [canSubmit, departure, destinationStop, onSubmit, originStop]);

  const submitOnEnter = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      submit();
    },
    [submit],
  );

  return {
    stopIndex,
    origin,
    setOrigin,
    originInvalid: rejected && !originStop,
    destination,
    setDestination,
    destinationInvalid: rejected && !destinationStop,
    departure,
    setDeparture,
    canSubmit,
    submit,
    submitOnEnter,
  };
}
