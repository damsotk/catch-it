import { useId, useRef, type ReactNode, type RefObject } from "react";
import type {
  PlaceField,
  RouteSearchFormState,
} from "@/features/route-search/hooks/useRouteSearchForm";
import { placeLabel } from "@/features/route-search/utils/myLocation";
import { RouteInputRow } from "./RouteInputRow";
import { StopSuggestionList } from "./StopSuggestionList";
import { useStopCombobox } from "../hooks/useStopCombobox";
import { useLanguage } from "@/lib/useLanguage";

type StopInputProps = {
  form: RouteSearchFormState;
  field: PlaceField;
  icon: ReactNode;
  tone: "blue" | "gray";
  isFirst?: boolean;
  placeholder: string;
  cardRef: RefObject<HTMLElement | null>;
};

export function StopInput({
  form,
  field,
  icon,
  tone,
  isFirst,
  placeholder,
  cardRef,
}: StopInputProps) {
  const { t } = useLanguage();
  const listId = useId();
  const rowRef = useRef<HTMLDivElement>(null);

  const value = form.query[field];
  const invalid = form.isInvalid(field);
  const combobox = useStopCombobox({
    index: form.stopIndex,
    value,
    actions: form.actionsFor(field),
    onChange: (next) => form.setPlace(field, next),
    onChoose: (name) => form.choosePlace(field, name),
    onAction: (action) => form.runAction(field, action),
    onFocus: () => form.startEditing(field),
    onBlur: form.stopEditing,
    onSubmit: form.submit,
  });

  return (
    <div ref={rowRef}>
      <RouteInputRow
        icon={icon}
        tone={tone}
        isFirst={isFirst}
        className="pr-13"
      >
        <input
          {...combobox.inputProps}
          value={placeLabel(value, t)}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-label={placeholder}
          aria-autocomplete="list"
          aria-expanded={combobox.visible}
          aria-controls={listId}
          aria-activedescendant={
            combobox.visible && combobox.activeIndex >= 0
              ? `${listId}-${combobox.activeIndex}`
              : undefined
          }
          aria-invalid={invalid}
          className={`w-full bg-transparent text-base outline-none placeholder:text-neutral-400 md:text-sm ${
            invalid ? "text-[#ff8a80]" : "text-neutral-100"
          }`}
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
