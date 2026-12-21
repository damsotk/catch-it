import { ArrowRightGlyph, ChevronUpGlyph } from "@/components/ui/icons";

type CollapsedSummaryProps = {
  route: { origin: string; destination: string } | null;
  visible: boolean;
};

// What is left of the desktop panel once it is folded away.
export function CollapsedSummary({ route, visible }: CollapsedSummaryProps) {
  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-x-0 bottom-0 flex h-[50px] items-center gap-2 px-5 text-sm font-semibold text-neutral-100 transition-opacity duration-200 ease-out max-md:hidden ${
        visible ? "opacity-100 delay-400" : "opacity-0"
      }`}
    >
      {route ? (
        <>
          <span className="truncate">{route.origin}</span>
          <span className="shrink-0 text-neutral-400">
            <ArrowRightGlyph />
          </span>
          <span className="truncate">{route.destination}</span>
        </>
      ) : (
        "Where to?"
      )}
      <span className="ml-auto shrink-0 text-neutral-400">
        <ChevronUpGlyph />
      </span>
    </div>
  );
}
