import { useEffect, useState } from "react";
import { secondsSince } from "@/lib/pragueClock";

const TICK_MS = 5000;

// The Prague time on the clock of the searched day, kept up to date.
export function useSecondsSince(date: string) {
  const [, tick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => tick((count) => count + 1), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return secondsSince(date);
}
