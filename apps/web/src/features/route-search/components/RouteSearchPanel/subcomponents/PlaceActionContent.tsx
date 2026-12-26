import type { ReactNode } from "react";
import { ArrowGlyph, MapGlyph, StarGlyph } from "@/components/ui/icons";
import type { PlaceAction } from "@/features/route-search/hooks/useRouteSearchForm";
import { useLanguage } from "@/lib/useLanguage";

const ICONS: Record<PlaceAction, ReactNode> = {
  location: <ArrowGlyph />,
  map: <MapGlyph />,
  saved: <StarGlyph filled />,
};

export function PlaceActionContent({ action }: { action: PlaceAction }) {
  const { t } = useLanguage();
  const labels: Record<PlaceAction, string> = {
    location: t.myLocation,
    map: t.findOnMap,
    saved: t.savedRoutes,
  };

  return (
    <>
      <span
        className={`-ml-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white [&>svg]:h-3 [&>svg]:w-3 ${
          action === "location" ? "bg-[#0a84ff]" : "bg-[#3a3f41]"
        }`}
      >
        {ICONS[action]}
      </span>
      <span className="-ml-0.5 text-sm font-semibold text-neutral-100">
        {labels[action]}
      </span>
    </>
  );
}
