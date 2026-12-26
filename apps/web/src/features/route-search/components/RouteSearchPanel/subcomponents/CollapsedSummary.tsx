import { ArrowRightGlyph, ChevronUpGlyph } from "@/components/ui/icons";
import { placeLabel } from "@/features/route-search/utils/myLocation";
import { useLanguage } from "@/lib/useLanguage";

type CollapsedSummaryProps = {
  route: { origin: string; destination: string } | null;
  visible: boolean;
};

export function CollapsedSummary({ route, visible }: CollapsedSummaryProps) {
  const { t } = useLanguage();
  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-x-0 bottom-0 flex h-[50px] items-center gap-2 px-5 text-sm font-semibold text-neutral-100 transition-opacity duration-200 ease-out max-md:hidden ${
        visible ? "opacity-100 delay-400" : "opacity-0"
      }`}
    >
      {route ? (
        <>
          <span className="truncate">{placeLabel(route.origin, t)}</span>
          <span className="shrink-0 text-neutral-400">
            <ArrowRightGlyph />
          </span>
          <span className="truncate">{placeLabel(route.destination, t)}</span>
        </>
      ) : (
        t.whereTo
      )}
      <span className="ml-auto shrink-0 text-neutral-400">
        <ChevronUpGlyph />
      </span>
    </div>
  );
}
