import { useState, type KeyboardEvent } from "react";
import { ChevronDownGlyph, ClockGlyph } from "@/components/ui/icons";
import {
  dateLimits,
  describeTime,
  withMode,
  type RouteTime,
  type RouteTimeMode,
} from "@/features/route-search/utils/routeTime";
import { RouteInputRow } from "./RouteInputRow";

const MODES: { mode: RouteTimeMode; label: string }[] = [
  { mode: "now", label: "Now" },
  { mode: "depart", label: "Depart" },
  { mode: "arrive", label: "Arrive" },
];

const INPUT_CLASS =
  "h-9 min-w-0 flex-1 rounded-xl bg-white/[0.06] px-3 text-base text-neutral-100 outline-none [color-scheme:dark] md:text-sm";

type TimeRowProps = {
  when: RouteTime;
  onChange: (when: RouteTime) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export function TimeRow({ when, onChange, onKeyDown }: TimeRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <RouteInputRow icon={<ClockGlyph />} tone="gray" isLast>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="-my-3.5 flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-3.5 text-left text-base text-neutral-100 md:text-sm"
        >
          <span className="truncate">{describeTime(when)}</span>
          <span
            className={`shrink-0 text-neutral-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <ChevronDownGlyph />
          </span>
        </button>
      </RouteInputRow>

      {open && (
        <div className="space-y-2 px-4 pb-3">
          <div
            role="group"
            aria-label="When to travel"
            className="flex rounded-xl bg-white/[0.06] p-0.5"
          >
            {MODES.map(({ mode, label }) => (
              <button
                key={mode}
                type="button"
                aria-pressed={when.mode === mode}
                onClick={() => {
                  onChange(withMode(when, mode));
                  if (mode === "now") setOpen(false);
                }}
                className={`h-8 flex-1 cursor-pointer rounded-[10px] text-xs font-semibold transition-colors ${
                  when.mode === mode
                    ? "bg-white/15 text-white"
                    : "text-neutral-400 hover:text-neutral-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {when.mode !== "now" && (
            <div className="flex gap-2">
              <input
                type="date"
                aria-label="Date"
                value={when.date}
                {...dateLimits()}
                onChange={(event) =>
                  onChange({ ...when, date: event.target.value })
                }
                onKeyDown={onKeyDown}
                className={INPUT_CLASS}
              />
              <input
                type="time"
                aria-label="Time"
                value={when.time}
                onChange={(event) =>
                  onChange({ ...when, time: event.target.value })
                }
                onKeyDown={onKeyDown}
                className={`${INPUT_CLASS} max-w-28`}
              />
            </div>
          )}
        </div>
      )}
    </>
  );
}
