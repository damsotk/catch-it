"use client";

import { useRef, type CSSProperties } from "react";
import type { RouteOption } from "@catch-it/core";
import type { RouteSearchStatus } from "@/features/route-search/hooks/useRouteSearch";
import type { RouteSearchFormState } from "@/features/route-search/hooks/useRouteSearchForm";
import { describeTime } from "@/features/route-search/utils/routeTime";
import { CollapsibleRow } from "./subcomponents/CollapsibleRow";
import { ChevronUpGlyph, CloseGlyph } from "@/components/ui/icons";
import { RouteOptionCard } from "./subcomponents/RouteOptionCard";
import { RouteOptionSkeletons } from "./subcomponents/RouteOptionSkeletons";
import { RouteSearchForm } from "./subcomponents/RouteSearchForm";
import { SearchSummary } from "./subcomponents/SearchSummary";
import { SheetHandle } from "./subcomponents/SheetHandle";
import { useRouteSearchPanel } from "./hooks/useRouteSearchPanel";
import { useScrollReveal } from "./hooks/useScrollReveal";

type RouteSearchPanelProps = {
  ready?: boolean;
  form: RouteSearchFormState;
  status: RouteSearchStatus;
  error: string | null;
  options: RouteOption[];
  selectedIndex: number;
  onSelectOption: (index: number) => void;
  onSheetRest: (height: number) => void;
};

export function RouteSearchPanel({
  ready = true,
  form,
  status,
  error,
  options,
  selectedIndex,
  onSelectOption,
  onSheetRest,
}: RouteSearchPanelProps) {
  const {
    expanded,
    setExpanded,
    showSummary,
    edit,
    selectOption,
    sheet,
    containerRef,
    headRef,
    onHeadFocus,
  } = useRouteSearchPanel({
    ready,
    status,
    query: form.query,
    onSelectOption,
    onSheetRest,
  });

  const listRef = useRef<HTMLDivElement>(null);
  useScrollReveal(listRef, options);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10"
    >
      <div
        onClick={!expanded ? () => setExpanded(true) : undefined}
        role={!expanded ? "button" : undefined}
        aria-label={!expanded ? "Expand route search" : undefined}
        tabIndex={!expanded ? 0 : undefined}
        style={{ "--sheet-height": `${sheet.height}px` } as CSSProperties}
        className={`pointer-events-auto absolute flex flex-col overflow-hidden border border-white/10 bg-[#23262e]/75 shadow-xl shadow-black/50 backdrop-blur-2xl max-md:inset-x-0 max-md:bottom-0 max-md:h-(--sheet-height) max-md:rounded-t-3xl max-md:border-b-0 max-md:bg-[#23262e]/90 md:bottom-[30px] md:left-3 md:w-80 md:rounded-3xl md:transition-[top] md:duration-500 md:ease-out ${
          sheet.dragging
            ? ""
            : "max-md:transition-[height] max-md:duration-300 max-md:ease-out"
        } ${
          expanded ? "md:top-[30px]" : "cursor-pointer md:top-[calc(100%-66px)]"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 bottom-1 flex h-9 items-center justify-center transition-opacity duration-200 ease-out max-md:hidden"
          style={{
            opacity: expanded ? 0 : 1,
            transitionDelay: expanded ? "0ms" : "400ms",
          }}
        >
          <ChevronUpGlyph />
        </div>

        <div
          ref={headRef}
          onFocus={onHeadFocus}
          onPointerDown={sheet.onPointerDown}
          className="flex shrink-0 flex-col max-md:touch-none max-md:pb-3"
        >
          <SheetHandle onClick={sheet.cycleSnap} />

          <CollapsibleRow
            expanded={expanded}
            order={0}
            className="px-5 pt-4 max-md:hidden"
          >
            <div className="flex items-center justify-between pb-2">
              <span className="text-sm font-semibold text-neutral-100">
                Find a route
              </span>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close route search"
                className="flex h-6 w-6 items-center justify-center"
              >
                <CloseGlyph />
              </button>
            </div>
          </CollapsibleRow>

          {showSummary ? (
            <SearchSummary
              origin={form.query.origin}
              destination={form.query.destination}
              time={describeTime(form.query.when)}
              onEdit={edit}
            />
          ) : (
            <RouteSearchForm
              form={form}
              expanded={expanded}
              searching={status === "loading"}
            />
          )}

          {status === "error" && (
            <p className="mx-5 mt-3 shrink-0 rounded-2xl bg-[#2a1f21] px-4 py-3 text-xs text-[#ff8a80] max-md:mx-4">
              {error}
            </p>
          )}
        </div>

        <div
          ref={listRef}
          className={`min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-5 pb-5 transition-opacity duration-300 [scrollbar-width:none] max-md:px-4 max-md:pt-px md:mt-3 [&::-webkit-scrollbar]:hidden ${
            expanded ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {status === "loading" ? (
            <RouteOptionSkeletons />
          ) : (
            options.map((option, index) => (
              <RouteOptionCard
                key={`${option.departTimeSec}-${index}`}
                option={option}
                selected={index === selectedIndex}
                onSelect={() => selectOption(index)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
