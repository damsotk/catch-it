import { useRef } from "react";
import { CollapsibleRow } from "./CollapsibleRow";
import { ArrowGlyph, ClockGlyph, PinGlyph } from "@/components/ui/icons";
import { RouteInputRow, RouteSubmitRow } from "./RouteInputRow";
import { StopInput } from "./StopInput";
import { SwapButton } from "./SwapButton";
import { isMyLocation } from "@/features/route-search/utils/myLocation";
import type { RouteSearchFormState } from "@/features/route-search/hooks/useRouteSearchForm";

const PLACE_INPUT_CLASS =
  "w-full bg-transparent text-base placeholder:text-neutral-400 outline-none md:text-sm";

type RouteSearchFormProps = {
  form: RouteSearchFormState;
  expanded: boolean;
  searching: boolean;
};

export function RouteSearchForm({
  form,
  expanded,
  searching,
}: RouteSearchFormProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div
        ref={cardRef}
        className="mx-4 shrink-0 md:mx-5 md:mt-1 overflow-hidden rounded-2xl bg-[#1f2423]"
      >
        <div className="relative">
          <CollapsibleRow expanded={expanded} order={1}>
            <StopInput
              icon={<ArrowGlyph />}
              tone="blue"
              isFirst
              placeholder="From"
              stopIndex={form.stopIndex}
              invalid={form.originInvalid}
              offerLocation={!isMyLocation(form.query.destination)}
              value={form.query.origin}
              onChange={form.setOrigin}
              onClear={() => form.clear("origin")}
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
              offerLocation={!isMyLocation(form.query.origin)}
              value={form.query.destination}
              onChange={form.setDestination}
              onClear={() => form.clear("destination")}
              onSubmit={form.submit}
              cardRef={cardRef}
              className={PLACE_INPUT_CLASS}
            />
          </CollapsibleRow>

          {expanded && <SwapButton onClick={form.swap} />}
        </div>

        <CollapsibleRow expanded={expanded} order={3}>
          <RouteInputRow icon={<ClockGlyph />} tone="gray">
            <span className="text-sm text-neutral-100">Depart</span>
            <input
              type="time"
              value={form.query.departure}
              onChange={(event) => form.setDeparture(event.target.value)}
              onKeyDown={form.submitOnEnter}
              className="bg-transparent text-base text-neutral-100 outline-none md:text-sm [color-scheme:dark]"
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
          className="mx-4 mt-3 shrink-0 rounded-2xl bg-[#2a1f21] px-4 py-3 text-xs text-[#ff8a80] md:mx-5"
        >
          Choose a stop from the list, so we know exactly where you mean.
        </p>
      )}
    </>
  );
}
