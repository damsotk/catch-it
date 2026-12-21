import { useId, useRef, type ReactNode, type RefObject } from "react";
import { RouteInputRow } from "./RouteInputRow";
import { ClearGlyph } from "@/components/ui/icons";
import type { IndexedStopName } from "@/features/stops";
import { StopSuggestionList } from "./StopSuggestionList";
import { useStopCombobox } from "../hooks/useStopCombobox";

type StopInputProps = {
  stopIndex: IndexedStopName[];
  invalid: boolean;
  offerLocation: boolean;
  icon: ReactNode;
  tone: "blue" | "gray";
  isFirst?: boolean;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  cardRef: RefObject<HTMLElement | null>;
  className: string;
};

export function StopInput({
  stopIndex,
  invalid,
  offerLocation,
  icon,
  tone,
  isFirst,
  placeholder,
  value,
  onChange,
  onClear,
  onSubmit,
  cardRef,
  className,
}: StopInputProps) {
  const listId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const combobox = useStopCombobox({
    index: stopIndex,
    value,
    offerLocation,
    onChange,
    onSubmit,
  });

  const clear = () => {
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div ref={rowRef}>
      <RouteInputRow
        icon={icon}
        tone={tone}
        isFirst={isFirst}
        className="pr-13"
      >
        <input
          ref={inputRef}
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
        {value !== "" && (
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
            aria-label={`Clear "${placeholder}"`}
            className="-my-2 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-neutral-100"
          >
            <ClearGlyph />
          </button>
        )}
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
