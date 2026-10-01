import { useId, useRef, type ReactNode, type RefObject } from "react";
import { RouteInputRow } from "./RouteInputRow";
import { StopSuggestionList } from "./StopSuggestionList";
import { useStopCombobox } from "../hooks/useStopCombobox";

type StopInputProps = {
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
  const combobox = useStopCombobox({ value, onChange, onSubmit });

  return (
    <div ref={rowRef}>
      <RouteInputRow icon={icon} tone={tone} isFirst={isFirst}>
        <input
          value={value}
          onChange={(event) => combobox.change(event.target.value)}
          onKeyDown={combobox.onKeyDown}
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
          className={className}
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
