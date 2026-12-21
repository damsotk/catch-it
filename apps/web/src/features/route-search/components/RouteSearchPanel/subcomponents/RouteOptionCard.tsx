import type { RouteOption } from "@catch-it/core";
import { LineBadge } from "@/components/ui/LineBadge";
import { formatClock, formatDuration } from "@/lib/format";
import { routeColor } from "@/features/route-search/utils/routeColor";
import { ArrowRightGlyph } from "@/components/ui/icons";

function transfersLabel(transfers: number) {
  if (transfers === 0) return "Direct";
  return transfers === 1 ? "1 transfer" : `${transfers} transfers`;
}

// The walk to the first stop, when the trip starts at the user's location.
function firstWalkLabel([first]: RouteOption["legs"]) {
  if (!first?.transfer) return null;
  return `${formatDuration(Math.max(60, first.alightTime - first.boardTime))} walk first`;
}

type RouteOptionCardProps = {
  option: RouteOption;
  selected: boolean;
  onSelect: () => void;
};

export function RouteOptionCard({
  option,
  selected,
  onSelect,
}: RouteOptionCardProps) {
  const firstWalk = firstWalkLabel(option.legs);
  const rides = option.legs.filter((leg) => !leg.transfer);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected}
      className={`w-full rounded-2xl px-4 py-3 text-left transition-colors duration-200 ${
        selected
          ? "bg-[#2b3230] ring-1 ring-white/15"
          : "bg-[#1f2423] hover:bg-[#242a29]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-neutral-100">
          {formatClock(option.departTimeSec)}
          <span className="flex text-neutral-500">
            <ArrowRightGlyph />
          </span>
          {formatClock(option.arriveTimeSec)}
        </span>
        <span className="shrink-0 text-xs text-neutral-400">
          {formatDuration(option.durationSec)}
        </span>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {rides.map((leg, index) => (
          <div
            key={`${leg.routeName}-${leg.boardTime}-${index}`}
            className="flex items-center gap-2"
          >
            <LineBadge
              name={leg.routeName}
              color={routeColor(leg)}
              className="min-w-9 shrink-0 text-center text-[11px]"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-neutral-300">
              {leg.stops[0]?.name ?? "—"}
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-neutral-500">
              {formatClock(leg.boardTime)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <span className="text-xs text-neutral-400">
          {transfersLabel(option.transfers)}
          {firstWalk && ` · ${firstWalk}`}
        </span>
        {option.isFastest && (
          <span className="rounded-full bg-[#2ed058]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2ed058]">
            Fastest
          </span>
        )}
      </div>
    </button>
  );
}
