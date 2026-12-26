import { Fragment } from "react";
import { LineBadge } from "@/components/ui/LineBadge";
import { ArrowRightGlyph, WalkGlyph } from "@/components/ui/icons";
import type { JourneyStep } from "@/features/route-search/utils/journeySteps";
import { routeColor } from "@/features/route-search/utils/routeColor";
import { formatDuration } from "@/lib/format";
import { useLanguage } from "@/lib/useLanguage";

export function JourneyLines({ steps }: { steps: JourneyStep[] }) {
  const { t } = useLanguage();
  const parts = steps.filter((step) => step.kind !== "change");

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      {parts.map((step, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <span className="text-neutral-500">
              <ArrowRightGlyph />
            </span>
          )}
          {step.kind === "ride" ? (
            <LineBadge
              name={step.leg.routeName}
              color={routeColor(step.leg)}
              className="min-w-8 text-center text-[11px]"
            />
          ) : (
            <span className="flex items-center text-xs text-neutral-400">
              <WalkGlyph />
              <span className="sr-only">{t.walk} </span>
              {formatDuration(Math.max(60, step.durationSec), t)}
            </span>
          )}
        </Fragment>
      ))}
    </span>
  );
}
