import { StarGlyph } from "@/components/ui/icons";
import { useLanguage } from "@/lib/useLanguage";

type FavoriteButtonProps = {
  favorite: boolean;
  onToggle: () => void;
};

export function FavoriteButton({ favorite, onToggle }: FavoriteButtonProps) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={favorite}
      aria-label={favorite ? t.removeFavorite : t.addFavorite}
      className={`flex h-12 w-12 md:h-11 md:w-11 shrink-0 cursor-pointer items-center justify-center transition-colors ${
        favorite ? "text-[#ffd60a]" : "text-neutral-400 hover:text-neutral-100"
      }`}
    >
      <StarGlyph filled={favorite} />
    </button>
  );
}
