import type { PlaceField } from "../hooks/useRouteSearchForm";

const TITLES: Record<PlaceField, string> = {
  origin: "Tap the stop to start from",
  destination: "Tap the stop to go to",
};

type MapPickBannerProps = {
  field: PlaceField;
  onCancel: () => void;
};

export function MapPickBanner({ field, onCancel }: MapPickBannerProps) {
  return (
    <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex justify-center md:left-[352px]">
      <div className="pointer-events-auto flex animate-suggestion-in items-center gap-1 rounded-full border border-white/10 bg-[#23262e]/90 pl-5 shadow-xl shadow-black/50 backdrop-blur-2xl">
        <span role="status" className="text-sm font-semibold text-neutral-100">
          {TITLES[field]}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 cursor-pointer px-4 text-sm text-neutral-400 transition-colors hover:text-neutral-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
