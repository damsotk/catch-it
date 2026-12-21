import { FavoriteButton } from "./FavoriteButton";

type ResultsToolbarProps = {
  count: number;
  favorite: boolean;
  onToggleFavorite: () => void;
};

export function ResultsToolbar({
  count,
  favorite,
  onToggleFavorite,
}: ResultsToolbarProps) {
  return (
    <div className="-my-2 flex items-center justify-between pl-1">
      <span className="text-xs font-semibold text-neutral-400">
        {count === 1 ? "1 connection" : `${count} connections`}
      </span>
      <div className="flex">
        <FavoriteButton favorite={favorite} onToggle={onToggleFavorite} />
      </div>
    </div>
  );
}
