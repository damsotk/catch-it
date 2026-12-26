import type { Ref } from "react";
import type { RouteOption } from "@catch-it/core";
import { describeDeparture } from "@/features/route-search/utils/departure";
import { toJourneySteps } from "@/features/route-search/utils/journeySteps";
import { formatDuration } from "@/lib/format";
import { JourneyLines } from "./JourneyLines";
import { JourneyPlan } from "./JourneyPlan";
import { useLanguage } from "@/lib/useLanguage";

type RouteOptionCardProps = {
  option: RouteOption;
  date: string;
  nowSec: number;
  selected: boolean;
  expanded: boolean;
  cardRef?: Ref<HTMLDivElement>;
  onToggle: () => void;
};

export function RouteOptionCard({
  option,
  date,
  nowSec,
  selected,
  expanded,
  cardRef,
  onToggle,
}: RouteOptionCardProps) {
  const { t } = useLanguage();
  const steps = toJourneySteps(option.legs);
  const { title, seconds, detail, departed } = describeDeparture(
    option,
    date,
    nowSec,
    selected,
    t,
  );

  return (
    <div
      ref={cardRef}
      className={`animate-fade-in rounded-2xl transition-colors duration-200 ${
        selected
          ? "bg-[#2b3230] ring-1 ring-white/15"
          : "bg-[#1f2423] hover:bg-[#242a29]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-current={selected}
        aria-expanded={expanded}
        className={`block w-full cursor-pointer px-4 py-3 text-left ${departed ? "opacity-50" : ""}`}
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-lg leading-6 font-semibold tabular-nums text-neutral-100">
            {title}
            {seconds && (
              <span className="text-sm font-normal text-neutral-400">
                {" "}
                {seconds}
              </span>
            )}
          </span>
          <span
            className={`shrink-0 text-sm ${
              option.isFastest
                ? "font-semibold text-[#2ed058]"
                : "text-neutral-300"
            }`}
          >
            {option.isFastest && `${t.fastest} · `}
            {formatDuration(option.durationSec, t)}
          </span>
        </span>
        <span className="mt-1.5 flex items-center justify-between gap-3">
          <JourneyLines steps={steps} />
          <span className="shrink-0 text-xs tabular-nums text-neutral-400">
            {detail}
          </span>
        </span>
      </button>
      {expanded && <JourneyPlan steps={steps} />}
    </div>
  );
}
