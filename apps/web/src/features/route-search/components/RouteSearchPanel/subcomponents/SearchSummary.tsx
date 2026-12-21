import { ArrowRightGlyph } from "@/components/ui/icons";

type SearchSummaryProps = {
  origin: string;
  destination: string;
  departure: string;
  onEdit: () => void;
};

export function SearchSummary({
  origin,
  destination,
  departure,
  onEdit,
}: SearchSummaryProps) {
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`Edit search: ${origin} to ${destination}, ${departure || "now"}`}
      className="mx-4 flex min-h-12 min-w-0 items-center gap-2 rounded-2xl bg-[#1f2423] px-4 text-left text-base font-semibold text-neutral-100"
    >
      <span className="truncate">{origin}</span>
      <span className="shrink-0 text-neutral-400">
        <ArrowRightGlyph />
      </span>
      <span className="min-w-0 flex-1 truncate">{destination}</span>
      <span className="shrink-0 text-sm font-normal text-neutral-400">
        {departure || "Now"}
      </span>
    </button>
  );
}
