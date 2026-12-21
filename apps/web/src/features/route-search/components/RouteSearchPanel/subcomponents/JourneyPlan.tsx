import type { ReactNode } from "react";
import type { JourneyStep } from "@/features/route-search/utils/journeySteps";
import { isMyLocation } from "@/features/route-search/utils/myLocation";
import { formatClock, formatDuration } from "@/lib/format";
import { JourneyRide } from "./JourneyRide";
import { JourneyRow } from "./JourneyRow";

const Note = ({ children }: { children: ReactNode }) => (
  <JourneyRow line="dotted">
    <span className="block py-1.5 text-xs text-neutral-400">{children}</span>
  </JourneyRow>
);

function JourneyStepRows({ step }: { step: JourneyStep }) {
  if (step.kind === "ride") return <JourneyRide leg={step.leg} />;

  const duration = formatDuration(Math.max(60, step.durationSec));

  if (step.kind === "change") {
    return (
      <Note>
        {step.to ? `Walk to ${step.to}` : "Change here"} · {duration}
      </Note>
    );
  }

  return (
    <JourneyRow time={formatClock(step.startTime)} line="dotted" dot>
      <span className="block pb-3 text-sm text-neutral-100">
        Walk to {isMyLocation(step.to) ? "your location" : step.to}
        <span className="block text-xs text-neutral-400">{duration}</span>
      </span>
    </JourneyRow>
  );
}

// The trip step by step: what to take, where to get off and how far to walk.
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
