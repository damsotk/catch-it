import { ArrowRightGlyph } from "@/components/ui/icons";
import { useLanguage } from "@/lib/useLanguage";

type SearchSummaryProps = {
  origin: string;
  destination: string;
  time: string;
  onEdit: () => void;
};

export function SearchSummary({
  origin,
  destination,
  time,
  onEdit,
}: SearchSummaryProps) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={t.editSearch(origin, destination, time)}
      className="mx-4 flex min-h-12 min-w-0 items-center gap-2 rounded-2xl bg-[#1f2423] px-4 text-left text-base font-semibold text-neutral-100"
    >
      <span className="truncate">{origin}</span>
      <span className="shrink-0 text-neutral-400">
        <ArrowRightGlyph />
      </span>
      <span className="min-w-0 flex-1 truncate">{destination}</span>
      <span className="shrink-0 text-sm font-normal text-neutral-400">
        {time}
      </span>
    </button>
  );
}
