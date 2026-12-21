import { useMemo, useState, type KeyboardEvent } from "react";
import type { PlaceAction } from "@/features/route-search/hooks/useRouteSearchForm";
import {
  suggestStops,
  type IndexedStopName,
  type StopSuggestion,
} from "@/features/stops";

const MAX_STOPS = 5;
const NOTHING = -1;

export type PlaceSuggestion = StopSuggestion | PlaceAction;

export const isAction = (
  suggestion: PlaceSuggestion,
): suggestion is PlaceAction => typeof suggestion === "string";

type UseStopComboboxOptions = {
  index: IndexedStopName[];
  value: string;
  actions: PlaceAction[];
  onChange: (value: string) => void;
  onChoose: (name: string) => void;
  onAction: (action: PlaceAction) => void;
  onFocus: () => void;
  onBlur: () => void;
  onSubmit: () => void;
};

export function useStopCombobox({
  index,
  value,
  actions,
  onChange,
  onChoose,
  onAction,
  onFocus,
  onBlur,
  onSubmit,
}: UseStopComboboxOptions) {
  const stops = useMemo(
    () => suggestStops(index, value, MAX_STOPS),
    [index, value],
  );
  const suggestions: PlaceSuggestion[] = [...stops, ...actions];

  const [open, setOpen] = useState(false);
  // Enter takes the best matching stop, but never an action by accident.
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const activeIndex = Math.min(
    highlighted ?? (stops.length > 0 ? 0 : NOTHING),
    suggestions.length - 1,
  );
  const visible = open && suggestions.length > 0;

  const show = () => {
    setOpen(true);
    setHighlighted(null);
  };

  const change = (next: string) => {
    onChange(next);
    show();
  };

  const pick = (suggestion: PlaceSuggestion) => {
    setOpen(false);
    // Leaving the field lets the next tap on it open the list again.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (isAction(suggestion)) onAction(suggestion);
    else onChoose(suggestion.name);
  };

  const move = (step: 1 | -1) => {
    const from = activeIndex === NOTHING && step === -1 ? 0 : activeIndex;
    setHighlighted((from + step + suggestions.length) % suggestions.length);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (visible && event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (visible && event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (visible && event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (visible && activeIndex !== NOTHING) pick(suggestions[activeIndex]);
      else onSubmit();
    }
  };

  return {
    suggestions,
    visible,
    activeIndex,
    setHighlighted,
    pick,
    inputProps: {
      onChange: (event: { target: { value: string } }) =>
        change(event.target.value),
      onKeyDown,
      onClick: show,
      onFocus: () => {
        onFocus();
        show();
      },
      onBlur: () => {
        setOpen(false);
        onBlur();
      },
    },
  };
}
