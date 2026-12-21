import { useRef } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import { CollapsibleRow } from "./CollapsibleRow";
import { ArrowGlyph, ClockGlyph, PinGlyph } from "@/components/ui/icons";
import { RouteInputRow, RouteSubmitRow } from "./RouteInputRow";
import { StopInput } from "./StopInput";
import { useRouteSearchForm } from "../hooks/useRouteSearchForm";

const PLACE_INPUT_CLASS =
  "w-full bg-transparent text-sm placeholder:text-neutral-400 outline-none";

type RouteSearchFormProps = {
  expanded: boolean;
  searching: boolean;
  onSearch: (request: RouteSearchRequest) => void;
};

export function RouteSearchForm({
  expanded,
  searching,
  onSearch,
}: RouteSearchFormProps) {
  const form = useRouteSearchForm(onSearch);
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div
        ref={cardRef}
        className="mx-5 mt-1 shrink-0 overflow-hidden rounded-2xl bg-[#1f2423]"
      >
        <CollapsibleRow expanded={expanded} order={1}>
          <StopInput
            icon={<ArrowGlyph />}
            tone="blue"
            isFirst
            placeholder="From"
            stopIndex={form.stopIndex}
            invalid={form.originInvalid}
            value={form.origin}
            onChange={form.setOrigin}
            onSubmit={form.submit}
            cardRef={cardRef}
            className={PLACE_INPUT_CLASS}
          />
        </CollapsibleRow>

        <CollapsibleRow expanded={expanded} order={2}>
          <StopInput
            icon={<PinGlyph />}
            tone="gray"
            placeholder="To"
            stopIndex={form.stopIndex}
            invalid={form.destinationInvalid}
            value={form.destination}
            onChange={form.setDestination}
            onSubmit={form.submit}
            cardRef={cardRef}
            className={PLACE_INPUT_CLASS}
          />
        </CollapsibleRow>

        <CollapsibleRow expanded={expanded} order={3}>
          <RouteInputRow icon={<ClockGlyph />} tone="gray">
            <span className="text-sm text-neutral-100">Depart</span>
            <input
              type="time"
              value={form.departure}
              onChange={(event) => form.setDeparture(event.target.value)}
              onKeyDown={form.submitOnEnter}
              className="bg-transparent text-sm text-neutral-100 outline-none [color-scheme:dark]"
            />
          </RouteInputRow>
        </CollapsibleRow>

        <CollapsibleRow expanded={expanded} order={4}>
          <RouteSubmitRow
            onClick={form.submit}
            disabled={!form.canSubmit || searching}
          >
            {searching ? "Searching…" : "Find a route"}
          </RouteSubmitRow>
        </CollapsibleRow>
      </div>

      {expanded && (form.originInvalid || form.destinationInvalid) && (
        <p
          role="alert"
          className="mx-5 mt-3 shrink-0 rounded-2xl bg-[#2a1f21] px-4 py-3 text-xs text-[#ff8a80]"
        >
          Choose a stop from the list, so we know exactly where you mean.
        </p>
      )}
    </>
  );
}
