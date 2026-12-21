import type { RouteLeg } from "@catch-it/core";

export type JourneyStep =
  | { kind: "ride"; leg: RouteLeg }
  | { kind: "walk"; to: string; startTime: number; durationSec: number }
  // The time between two rides; `to` is set when the next one leaves from a
  // stop with another name.
  | { kind: "change"; to: string | null; durationSec: number };

const firstStop = (leg: RouteLeg) => leg.stops[0].name;
const lastStop = (leg: RouteLeg) => leg.stops[leg.stops.length - 1].name;

export function toJourneySteps(legs: RouteLeg[]): JourneyStep[] {
  const steps: JourneyStep[] = [];
  let previousRide: RouteLeg | null = null;
  let walks: RouteLeg[] = [];

  const addWalk = () => {
    if (walks.length === 0) return;
    const last = walks[walks.length - 1];
    steps.push({
      kind: "walk",
      to: lastStop(last),
      startTime: walks[0].boardTime,
      durationSec: last.alightTime - walks[0].boardTime,
    });
  };

  for (const leg of legs) {
    if (leg.transfer) {
      walks.push(leg);
      continue;
    }

    if (previousRide) {
      const to = firstStop(leg);
      steps.push({
        kind: "change",
        to: to === lastStop(previousRide) ? null : to,
        durationSec: leg.boardTime - previousRide.alightTime,
      });
    } else {
      addWalk();
    }

    steps.push({ kind: "ride", leg });
    previousRide = leg;
    walks = [];
  }

  addWalk();
  return steps;
}
