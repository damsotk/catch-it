import { useMemo, useState, type KeyboardEvent } from "react";
import {
  findStopName,
  suggestStops,
  type IndexedStopName,
  type StopSuggestion,
} from "@/features/stops";

const MAX_SUGGESTIONS = 6;

type UseStopComboboxOptions = {
  index: IndexedStopName[];
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function useStopCombobox({
  index,
  value,
  onChange,
  onSubmit,
}: UseStopComboboxOptions) {
  const suggestions = useMemo(
    () => suggestStops(index, value, MAX_SUGGESTIONS),
    [index, value],
  );

  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);

  const alreadyPicked =
    suggestions.length === 1 && suggestions[0].name === value;
  const visible = open && suggestions.length > 0 && !alreadyPicked;
  const activeIndex = Math.min(highlighted, suggestions.length - 1);

  const change = (next: string) => {
    onChange(next);
    setOpen(true);
    setHighlighted(0);
  };

  const pick = (suggestion: StopSuggestion) => {
    onChange(suggestion.name);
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
