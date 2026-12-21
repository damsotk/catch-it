import { FavoriteButton } from "./FavoriteButton";
import { ShareButton } from "./ShareButton";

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
  return (
    <div className="-my-2 flex items-center justify-between pl-1">
      <span className="text-xs font-semibold text-neutral-400">
        {count === 1 ? "1 connection" : `${count} connections`}
      </span>
      <div className="flex">
        <ShareButton path={sharePath} />
        <FavoriteButton favorite={favorite} onToggle={onToggleFavorite} />
      </div>
    </div>
  );
}
