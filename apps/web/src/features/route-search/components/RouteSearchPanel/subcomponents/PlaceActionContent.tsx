import type { ReactNode } from "react";
import { ArrowGlyph, MapGlyph, StarGlyph } from "@/components/ui/icons";
import { MY_LOCATION } from "@/features/route-search/utils/myLocation";
import type { PlaceAction } from "@/features/route-search/hooks/useRouteSearchForm";

const ACTIONS: Record<PlaceAction, { icon: ReactNode; label: string }> = {
  location: { icon: <ArrowGlyph />, label: MY_LOCATION },
  map: { icon: <MapGlyph />, label: "Find on map" },
  saved: { icon: <StarGlyph filled />, label: "Saved routes" },
};

export function PlaceActionContent({ action }: { action: PlaceAction }) {
  const { icon, label } = ACTIONS[action];

  return (
    <>
      <span
        className={`-ml-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white [&>svg]:h-3 [&>svg]:w-3 ${
          action === "location" ? "bg-[#0a84ff]" : "bg-[#3a3f41]"
        }`}
      >
        {icon}
      </span>
      <span className="-ml-0.5 text-sm font-semibold text-neutral-100">
        {label}
      </span>
    </>
  );
}
