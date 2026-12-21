import { useEffect, useRef, useState } from "react";
import type { RouteOption } from "@catch-it/core";

// The connection opened into its step-by-step plan, one at a time.
export function useExpandedOption(options: RouteOption[]) {
  const [expanded, setExpanded] = useState<RouteOption | null>(null);
  const expandedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    expandedRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [expanded]);

  return {
    expandedIndex: expanded ? options.indexOf(expanded) : -1,
    expandedRef,
    toggle: (index: number) =>
      setExpanded(options[index] === expanded ? null : options[index]),
  };
}
