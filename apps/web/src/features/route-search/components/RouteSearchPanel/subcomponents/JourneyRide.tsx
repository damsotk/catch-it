import { useState } from "react";
import type { RouteLeg } from "@catch-it/core";
import { LineBadge } from "@/components/ui/LineBadge";
import { ChevronDownGlyph } from "@/components/ui/icons";
import { routeColor } from "@/features/route-search/utils/routeColor";
import { formatClock, formatDuration } from "@/lib/format";
import { JourneyRow } from "./JourneyRow";
import { useLanguage } from "@/lib/useLanguage";

export function JourneyRide({ leg }: { leg: RouteLeg }) {
  const { t } = useLanguage();
  const [showStops, setShowStops] = useState(false);

  const color = routeColor(leg);
  const passed = leg.stops.slice(1, -1);
  const stopCount = leg.stops.length - 1;
  const summary = `${t.stops(stopCount)} · ${formatDuration(leg.alightTime - leg.boardTime, t)}`;

  return (
    <>
      <JourneyRow
        time={formatClock(leg.boardTime)}
        line="solid"
        dot
        color={color}
      >
        <span className="block text-sm font-semibold text-neutral-100">
          {leg.stops[0].name}
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs text-neutral-300">
          <LineBadge
            name={leg.routeName}
            color={color}
            className="min-w-8 shrink-0 text-center text-[11px]"
          />
          {leg.headsign && <span>{t.towards(leg.headsign)}</span>}
        </span>
        {passed.length === 0 ? (
          <span className="block py-2 text-xs text-neutral-400">{summary}</span>
        ) : (
          <button
            type="button"
            onClick={() => setShowStops(!showStops)}
            aria-expanded={showStops}
            className="flex min-h-9 cursor-pointer items-center gap-1 text-xs text-neutral-400 transition-colors hover:text-neutral-100"
          >
            {summary}
            <span
              className={`transition-transform duration-200 ${showStops ? "rotate-180" : ""}`}
            >
              <ChevronDownGlyph />
            </span>
          </button>
        )}
        {showStops && (
          <ul className="animate-fade-in space-y-1.5 pb-3 text-xs text-neutral-300">
            {passed.map((stop, index) => (
              <li key={index}>{stop.name}</li>
            ))}
          </ul>
        )}
      </JourneyRow>
      <JourneyRow time={formatClock(leg.alightTime)} dot color={color}>
        <span className="block text-sm text-neutral-100">
          <span className="text-neutral-400">{t.getOffAt} </span>
          <span className="font-semibold">{leg.stops[stopCount].name}</span>
        </span>
      </JourneyRow>
    </>
  );
}
