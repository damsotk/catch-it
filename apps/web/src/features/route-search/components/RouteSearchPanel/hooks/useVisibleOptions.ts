import { useState } from "react";
import type { RouteOption } from "@catch-it/core";

const PAGE_SIZE = 5;

// Shows the connections a few at a time, starting over for every new search.
export function useVisibleOptions(options: RouteOption[]) {
  const [count, setCount] = useState(PAGE_SIZE);
  const [seenOptions, setSeenOptions] = useState(options);

  if (options !== seenOptions) {
    setSeenOptions(options);
    setCount(PAGE_SIZE);
  }

  return {
    visible: options.slice(0, count),
    hidden: options.slice(count),
    showMore: () => setCount(count + PAGE_SIZE),
  };
}
