import type { ReactNode } from "react";

const NEUTRAL = "#7d8388";

type JourneyRowProps = {
  time?: string;
  // How the way continues below this row.
  line?: "solid" | "dotted";
  dot?: boolean;
  color?: string;
  children: ReactNode;
};

// Time on the left, then the drawn way, then what happens there.
export function JourneyRow({
  time,
  line,
  dot = false,
  color = NEUTRAL,
  children,
}: JourneyRowProps) {
  return (
    <div className="flex gap-2.5">
      <span className="w-9 shrink-0 text-xs leading-5 tabular-nums text-neutral-400">
        {time}
      </span>
      <span aria-hidden className="relative w-3 shrink-0">
        {line && (
          <span
            className={`absolute left-1/2 -translate-x-1/2 border-l-2 ${dot ? "top-2.5" : "top-0"} -bottom-2.5 ${
              line === "dotted" ? "border-dotted" : ""
            }`}
            style={{ borderColor: color }}
          />
        )}
        {dot && (
          <span
            className="absolute top-1 left-0 z-10 h-3 w-3 rounded-full border-2 bg-[#2b3230]"
            style={{ borderColor: color }}
          />
        )}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
