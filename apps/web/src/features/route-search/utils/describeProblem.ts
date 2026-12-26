import type { Messages, RouteSearchProblem } from "@catch-it/core";
import { placeLabel } from "./myLocation";

export function describeProblem(problem: RouteSearchProblem, t: Messages) {
  switch (problem.code) {
    case "unknownStop":
      return t.unknownStop(problem.name);
    case "walkInstead":
      return t.walkInstead(problem.minutes);
    case "noConnection":
      return t.noConnection(
        placeLabel(problem.origin, t),
        placeLabel(problem.destination, t),
      );
    default:
      return t.problems[problem.code] ?? t.problems.failed;
  }
}
