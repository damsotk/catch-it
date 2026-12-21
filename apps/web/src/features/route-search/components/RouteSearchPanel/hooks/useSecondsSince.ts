import { useEffect, useState } from "react";
import { secondsSince } from "@/lib/pragueClock";

const SECOND_MS = 1000;

// The Prague time on the clock of the searched day, updated every second.
export function useSecondsSince(date: string) {
  const [now, setNow] = useState(() => ({ date, sec: secondsSince(date) }));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    // Waits for the next full second, so that none is ever skipped.
    const schedule = () => {
      timer = setTimeout(
        () => {
          setNow({ date, sec: secondsSince(date) });
          schedule();
        },
        SECOND_MS - (Date.now() % SECOND_MS),
      );
    };

    schedule();
    return () => clearTimeout(timer);
  }, [date]);

  return now.date === date ? now.sec : secondsSince(date);
}
