import { useId, useRef, type ReactNode, type RefObject } from "react";
import { RouteInputRow } from "./RouteInputRow";
import type { IndexedStopName } from "@/features/stops";
import { StopSuggestionList } from "./StopSuggestionList";
import { useStopCombobox } from "../hooks/useStopCombobox";

type StopInputProps = {
  stopIndex: IndexedStopName[];
  invalid: boolean;
  icon: ReactNode;
  tone: "blue" | "gray";
  isFirst?: boolean;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  cardRef: RefObject<HTMLElement | null>;
  className: string;
};

export function StopInput({
  stopIndex,
  invalid,
  icon,
  tone,
  isFirst,
  placeholder,
  value,
  onChange,
  onSubmit,
  cardRef,
  className,
}: StopInputProps) {
  const listId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const combobox = useStopCombobox({
    index: stopIndex,
    value,
    onChange,
    onSubmit,
  });

  return (
    <div ref={rowRef}>
      <RouteInputRow icon={icon} tone={tone} isFirst={isFirst}>
        <input
          value={value}
          onChange={(event) => combobox.change(event.target.value)}
          onKeyDown={combobox.onKeyDown}
          onFocus={combobox.onFocus}
          onBlur={combobox.close}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={combobox.visible}
          aria-controls={listId}
          aria-activedescendant={
            combobox.visible ? `${listId}-${combobox.activeIndex}` : undefined
          }
          aria-invalid={invalid}
          className={`${className} ${invalid ? "text-[#ff8a80]" : "text-neutral-100"}`}
        />
      </RouteInputRow>

      {combobox.visible && (
        <StopSuggestionList
          id={listId}
          query={value}
          suggestions={combobox.suggestions}
          activeIndex={combobox.activeIndex}
          rowRef={rowRef}
          cardRef={cardRef}
          onHighlight={combobox.setHighlighted}
          onPick={combobox.pick}
        />
      )}
    </div>
  );
}
