import { FavoriteButton } from "./FavoriteButton";
import { ShareButton } from "./ShareButton";
import { useLanguage } from "@/lib/useLanguage";

type ResultsToolbarProps = {
  count: number;
  sharePath: string;
  favorite: boolean;
  onToggleFavorite: () => void;
};

export function ResultsToolbar({
  count,
  sharePath,
  favorite,
  onToggleFavorite,
}: ResultsToolbarProps) {
  const { t } = useLanguage();
  return (
    <div className="mb-0 flex md:-mt-2 items-center justify-between pl-1">
      <span className="text-xs font-semibold text-neutral-400">
        {t.connections(count)}
      </span>
      <div className="flex">
        <ShareButton path={sharePath} />
        <FavoriteButton favorite={favorite} onToggle={onToggleFavorite} />
      </div>
    </div>
  );
}
