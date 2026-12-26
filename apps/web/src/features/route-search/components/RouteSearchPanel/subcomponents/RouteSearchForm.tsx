import { useRef } from "react";
import { CollapsibleRow } from "./CollapsibleRow";
import { ArrowGlyph, PinGlyph } from "@/components/ui/icons";
import { SearchButton } from "./SearchButton";
import { StopInput } from "./StopInput";
import { SwapButton } from "./SwapButton";
import { TimeRow } from "./TimeRow";
import type { RouteSearchFormState } from "@/features/route-search/hooks/useRouteSearchForm";
import { useLanguage } from "@/lib/useLanguage";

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
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div
        ref={cardRef}
        className="mx-4 shrink-0 md:mx-5 overflow-hidden rounded-2xl bg-[#1f2423]"
      >
        <div className="relative">
          <CollapsibleRow expanded={expanded} order={1}>
            <StopInput
              icon={<ArrowGlyph />}
              tone="blue"
              isFirst
              placeholder={t.from}
              form={form}
              field="origin"
              cardRef={cardRef}
            />
          </CollapsibleRow>

          <CollapsibleRow expanded={expanded} order={2}>
            <StopInput
              icon={<PinGlyph />}
              tone="gray"
              placeholder={t.to}
              form={form}
              field="destination"
              cardRef={cardRef}
            />
          </CollapsibleRow>

          {expanded && <SwapButton onClick={form.swap} />}
        </div>

        <CollapsibleRow expanded={expanded} order={3} maxHeight={160}>
          <TimeRow
            when={form.query.when}
            onChange={form.setWhen}
            onKeyDown={form.submitOnEnter}
          />
        </CollapsibleRow>
      </div>

      <CollapsibleRow
        expanded={expanded}
        order={4}
        maxHeight={64}
        className="shrink-0 px-4 md:px-5"
      >
        <div className="pt-2.5">
          <SearchButton
            searching={searching}
            disabled={!form.canSubmit || searching}
            quiet={form.isAnswered}
            onClick={form.submit}
          />
        </div>
      </CollapsibleRow>

      {expanded &&
        (form.isInvalid("origin") || form.isInvalid("destination")) && (
          <p
            role="alert"
            className="mx-4 mt-3 shrink-0 rounded-2xl bg-[#2a1f21] px-4 py-3 text-xs text-[#ff8a80] md:mx-5"
          >
            {t.chooseFromList}
          </p>
        )}
    </>
  );
}
