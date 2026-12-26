import { useLayoutEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { isAction, type PlaceSuggestion } from "../hooks/useStopCombobox";
import { PlaceActionContent } from "./PlaceActionContent";
import { LineBadge } from "@/components/ui/LineBadge";
import { normalizeStopName, type StopSuggestion } from "@/features/stops";
import { MODE_COLORS } from "@/features/stops/constants/transitModes";

const MAX_VISIBLE_LINES = 3;
const ITEM_STAGGER_MS = 35;
const LIST_GAP_PX = 4;
const MIN_LIST_HEIGHT_PX = 120;

type Position = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

function visibleBottom() {
  const viewport = window.visualViewport;
  return viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
}

function useAnchoredPosition(
  rowRef: RefObject<HTMLElement | null>,
  cardRef: RefObject<HTMLElement | null>,
) {
  const [position, setPosition] = useState<Position | null>(null);

  useLayoutEffect(() => {
    let frame = 0;

    const follow = () => {
      const row = rowRef.current?.getBoundingClientRect();
      const card = cardRef.current?.getBoundingClientRect();
      if (row && card) {
        const top = row.bottom + LIST_GAP_PX;
        const next = {
          top,
          left: card.left,
          width: card.width,
          maxHeight: Math.max(
            MIN_LIST_HEIGHT_PX,
            visibleBottom() - top - LIST_GAP_PX,
          ),
        };
        setPosition((current) =>
          current?.top === next.top &&
          current.left === next.left &&
          current.width === next.width &&
          current.maxHeight === next.maxHeight
            ? current
            : next,
        );
      }
      frame = requestAnimationFrame(follow);
    };

    follow();
    return () => cancelAnimationFrame(frame);
  }, [cardRef, rowRef]);

  return position;
}

function splitMatch(name: string, query: string) {
  const needle = normalizeStopName(query.trim());
  const normalized = normalizeStopName(name);
  const start = normalized.indexOf(needle);
  if (!needle || start === -1 || normalized.length !== name.length) {
    return [name, "", ""];
  }
  const end = start + needle.length;
  return [name.slice(0, start), name.slice(start, end), name.slice(end)];
}

function StopSuggestionContent({
  suggestion,
  query,
}: {
  suggestion: StopSuggestion;
  query: string;
}) {
  const [before, match, after] = splitMatch(suggestion.name, query);
  const visibleLines = suggestion.lines.slice(0, MAX_VISIBLE_LINES);
  const hiddenCount = suggestion.lines.length - visibleLines.length;

  return (
    <>
      <span
        aria-hidden
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: MODE_COLORS[suggestion.mode] }}
      />
      <span className="min-w-0 flex-1 truncate text-sm text-neutral-400">
        {before}
        <span className="font-semibold text-neutral-100">{match}</span>
        {after}
      </span>
      <span className="flex shrink-0 items-center gap-1">
        {visibleLines.map((line) => (
          <LineBadge
            key={`${line.mode}-${line.name}`}
            name={line.name}
            color={line.color ?? MODE_COLORS[line.mode]}
            variant="outline"
          />
        ))}
        {hiddenCount > 0 && (
          <span className="text-[11px] leading-5 text-white/50">
            +{hiddenCount}
          </span>
        )}
      </span>
    </>
  );
}

type StopSuggestionListProps = {
  id: string;
  query: string;
  suggestions: PlaceSuggestion[];
  activeIndex: number;
  rowRef: RefObject<HTMLElement | null>;
  cardRef: RefObject<HTMLElement | null>;
  onHighlight: (index: number) => void;
  onPick: (suggestion: PlaceSuggestion) => void;
};

export function StopSuggestionList({
  id,
  query,
  suggestions,
  activeIndex,
  rowRef,
  cardRef,
  onHighlight,
  onPick,
}: StopSuggestionListProps) {
  const position = useAnchoredPosition(rowRef, cardRef);
  if (!position) return null;

  return createPortal(
    <ul
      id={id}
      role="listbox"
      className="fixed z-30 overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#23262e]/90 py-1 shadow-xl shadow-black/50 backdrop-blur-2xl"
      style={position}
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={isAction(suggestion) ? suggestion : suggestion.name}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === activeIndex}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onPick(suggestion)}
          onMouseEnter={() => onHighlight(index)}
          className={`flex animate-suggestion-in cursor-pointer items-center gap-2.5 px-4 py-2.5 transition-colors duration-150 ${
            index === activeIndex ? "bg-white/[0.08]" : ""
          }`}
          style={{ animationDelay: `${index * ITEM_STAGGER_MS}ms` }}
        >
          {isAction(suggestion) ? (
            <PlaceActionContent action={suggestion} />
          ) : (
            <StopSuggestionContent suggestion={suggestion} query={query} />
          )}
        </li>
      ))}
    </ul>,
    document.body,
  );
}
