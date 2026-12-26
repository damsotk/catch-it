import type { RouteOption, RouteSearchResult } from "@catch-it/core";
import { formatDuration } from "@/lib/format";
import { useExpandedOption } from "../hooks/useExpandedOption";
import { useSecondsSince } from "../hooks/useSecondsSince";
import { useVisibleOptions } from "../hooks/useVisibleOptions";
import { RouteOptionCard } from "./RouteOptionCard";
import { useLanguage } from "@/lib/useLanguage";

type RouteOptionListProps = {
  found: RouteSearchResult;
  selectedIndex: number;
  onSelect: (index: number) => void;
};

const isLatestFirst = (options: RouteOption[]) =>
  options.length > 1 && options[0].departTimeSec > options[1].departTimeSec;

export function RouteOptionList({
  found: { options, date },
  selectedIndex,
  onSelect,
}: RouteOptionListProps) {
  const { t } = useLanguage();
  const nowSec = useSecondsSince(date);
  const { visible, hidden, showMore } = useVisibleOptions(options);
  const { expandedIndex, expandedRef, toggle } = useExpandedOption(options);
  const hiddenFastest = hidden.find((option) => option.isFastest);

  return (
    <>
      {visible.map((option, index) => (
        <RouteOptionCard
          key={`${option.departTimeSec}-${index}`}
          option={option}
          date={date}
          nowSec={nowSec}
          selected={index === selectedIndex}
          expanded={index === expandedIndex}
          cardRef={index === expandedIndex ? expandedRef : undefined}
          onToggle={() => {
            onSelect(index);
            toggle(index);
          }}
        />
      ))}
      {hidden.length > 0 && (
        <button
          type="button"
          onClick={showMore}
          className="min-h-11 w-full cursor-pointer rounded-2xl text-sm font-semibold text-neutral-300 transition-colors hover:bg-white/5"
        >
          {isLatestFirst(options) ? t.showEarlier : t.showLater}
          {hiddenFastest && (
            <span className="font-normal text-[#2ed058]">
              {" "}
              · {t.fastest.toLowerCase()}{" "}
              {formatDuration(hiddenFastest.durationSec, t)}
            </span>
          )}
        </button>
      )}
    </>
  );
}
