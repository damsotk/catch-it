import type { PlaceField } from "../hooks/useRouteSearchForm";
import { useLanguage } from "@/lib/useLanguage";

type MapPickBannerProps = {
  field: PlaceField;
  onCancel: () => void;
};

export function MapPickBanner({ field, onCancel }: MapPickBannerProps) {
  const { t } = useLanguage();
  return (
    <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex justify-center md:left-[352px]">
      <div className="pointer-events-auto flex animate-suggestion-in items-center gap-1 rounded-full border border-white/10 bg-[#23262e]/90 pl-5 shadow-xl shadow-black/50 backdrop-blur-2xl">
        <span role="status" className="text-sm font-semibold text-neutral-100">
          {field === "origin" ? t.pickOrigin : t.pickDestination}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 cursor-pointer px-4 text-sm text-neutral-400 transition-colors hover:text-neutral-100"
        >
          {t.cancel}
        </button>
      </div>
    </div>
  );
}
