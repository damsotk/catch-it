import type { ReactNode } from "react";
import type { JourneyStep } from "@/features/route-search/utils/journeySteps";
import { isMyLocation } from "@/features/route-search/utils/myLocation";
import { formatClock, formatDuration } from "@/lib/format";
import { JourneyRide } from "./JourneyRide";
import { JourneyRow } from "./JourneyRow";
import { useLanguage } from "@/lib/useLanguage";

const Note = ({ children }: { children: ReactNode }) => (
  <JourneyRow line="dotted">
    <span className="block py-1.5 text-xs text-neutral-400">{children}</span>
  </JourneyRow>
);

function JourneyStepRows({ step }: { step: JourneyStep }) {
  const { t } = useLanguage();

  if (step.kind === "ride") return <JourneyRide leg={step.leg} />;

  const duration = formatDuration(Math.max(60, step.durationSec), t);

  if (step.kind === "change") {
    return (
      <Note>
        {step.to ? t.walkTo(step.to) : t.changeHere} · {duration}
      </Note>
    );
  }

  return (
    <JourneyRow time={formatClock(step.startTime)} line="dotted" dot>
      <span className="block pb-3 text-sm text-neutral-100">
        {isMyLocation(step.to) ? t.walkToMyLocation : t.walkTo(step.to)}
        <span className="block text-xs text-neutral-400">{duration}</span>
      </span>
    </JourneyRow>
  );
}

export function JourneyPlan({ steps }: { steps: JourneyStep[] }) {
  return (
    <ol className="animate-fade-in border-t border-white/10 px-4 pt-3 pb-3">
      {steps.map((step, index) => (
        <li key={index}>
          <JourneyStepRows step={step} />
        </li>
      ))}
    </ol>
  );
}
