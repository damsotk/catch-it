import { ArrowRightGlyph } from "@/components/ui/icons";
import { placeLabel } from "@/features/route-search/utils/myLocation";
import type { SavedRoute } from "@/features/route-search/utils/savedRoutes";
import { FavoriteButton } from "./FavoriteButton";
import { useLanguage } from "@/lib/useLanguage";

type SavedRoutesProps = {
  routes: SavedRoute[];
  onPick: (route: SavedRoute) => void;
  onToggleFavorite: (route: SavedRoute) => void;
};

export function SavedRoutes({
  routes,
  onPick,
  onToggleFavorite,
}: SavedRoutesProps) {
  const { t } = useLanguage();
  if (routes.length === 0) return null;

  return (
    <section aria-label={t.savedRoutes}>
      <h2 className="px-1 pb-1.5 text-xs font-semibold text-neutral-400">
        {t.savedRoutes}
      </h2>
      <ul className="overflow-hidden rounded-2xl bg-[#1f2423]">
        {routes.map((route) => (
          <li
            key={`${route.origin}|${route.destination}`}
            className="flex items-center border-white/10 pr-1 not-first:border-t"
          >
            <button
              type="button"
              onClick={() => onPick(route)}
              className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 pl-4 text-left text-sm text-neutral-100"
            >
              <span className="truncate">{placeLabel(route.origin, t)}</span>
              <span className="shrink-0 text-neutral-400">
                <ArrowRightGlyph />
              </span>
              <span className="truncate">
                {placeLabel(route.destination, t)}
              </span>
            </button>
            <FavoriteButton
              favorite={route.favorite}
              onToggle={() => onToggleFavorite(route)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
