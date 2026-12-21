import { useMemo, useState, type KeyboardEvent } from "react";
import { locate } from "@/lib/locate";
import {
  isMyLocation,
  MY_LOCATION,
  suggestsMyLocation,
} from "@/features/route-search/utils/myLocation";
import {
  findStopName,
  suggestStops,
  type IndexedStopName,
  type StopSuggestion,
} from "@/features/stops";

const MAX_SUGGESTIONS = 6;

export type PlaceSuggestion = StopSuggestion | typeof MY_LOCATION;

type UseStopComboboxOptions = {
  index: IndexedStopName[];
  value: string;
  offerLocation: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function useStopCombobox({
  index,
  value,
  offerLocation,
  onChange,
  onSubmit,
}: UseStopComboboxOptions) {
  const suggestions = useMemo<PlaceSuggestion[]>(() => {
    const stops = suggestStops(index, value, MAX_SUGGESTIONS);
    return offerLocation && suggestsMyLocation(value)
      ? [MY_LOCATION, ...stops]
      : stops;
  }, [index, offerLocation, value]);

  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);

  const [onlySuggestion] = suggestions;
  const alreadyPicked =
    isMyLocation(value) ||
    (suggestions.length === 1 &&
      onlySuggestion !== MY_LOCATION &&
      onlySuggestion.name === value);
  const visible = open && suggestions.length > 0 && !alreadyPicked;
  const activeIndex = Math.min(highlighted, suggestions.length - 1);

  const change = (next: string) => {
    onChange(next);
    setOpen(true);
    setHighlighted(0);
  };

  const pick = (suggestion: PlaceSuggestion) => {
    if (suggestion === MY_LOCATION) {
      onChange(MY_LOCATION);
      // Asks for permission right away; a refusal is reported by the search.
      locate().catch(() => {});
    } else {
      onChange(suggestion.name);
    }
    setOpen(false);
  };

  const close = () => setOpen(false);

  // Coming back to an unfinished name offers the list again.
  const onFocus = () => {
    if (!findStopName(index, value)) setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (visible && event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((activeIndex + 1) % suggestions.length);
    } else if (visible && event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted(
        (activeIndex - 1 + suggestions.length) % suggestions.length,
      );
    } else if (visible && event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (visible) pick(suggestions[activeIndex]);
      else onSubmit();
    }
  };

  return {
    suggestions,
    visible,
    activeIndex,
    setHighlighted,
    change,
    pick,
    close,
    onFocus,
    onKeyDown,
  };
}
