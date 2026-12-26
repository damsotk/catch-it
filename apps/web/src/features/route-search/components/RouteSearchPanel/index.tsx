"use client";

import { type CSSProperties } from "react";
import type {
  RouteOption,
  RouteSearchProblem,
  RouteSearchResult,
} from "@catch-it/core";
import type { RouteSearchStatus } from "@/features/route-search/hooks/useRouteSearch";
import type { RouteSearchFormState } from "@/features/route-search/hooks/useRouteSearchForm";
import { describeProblem } from "@/features/route-search/utils/describeProblem";
import { placeLabel } from "@/features/route-search/utils/myLocation";
import { describeTime } from "@/features/route-search/utils/routeTime";
import type { SavedRoutesState } from "@/features/route-search/hooks/useSavedRoutes";
import { isSameRoute } from "@/features/route-search/utils/savedRoutes";
import { toConnectionUrl } from "@/features/route-search/utils/routeUrl";
import { ResultsToolbar } from "./subcomponents/ResultsToolbar";
import { SavedRoutes } from "./subcomponents/SavedRoutes";
import { CollapsedSummary } from "./subcomponents/CollapsedSummary";
import { CollapsibleRow } from "./subcomponents/CollapsibleRow";
import { ChevronDownGlyph } from "@/components/ui/icons";
import { RouteOptionList } from "./subcomponents/RouteOptionList";
import { RouteOptionSkeletons } from "./subcomponents/RouteOptionSkeletons";
import { RouteSearchForm } from "./subcomponents/RouteSearchForm";
import { SearchSummary } from "./subcomponents/SearchSummary";
import { SettingsButton } from "./subcomponents/SettingsButton";
import { SettingsPanel } from "./subcomponents/SettingsPanel";
import { SheetHandle } from "./subcomponents/SheetHandle";
import { useRouteSearchPanel } from "./hooks/useRouteSearchPanel";
import { useLanguage } from "@/lib/useLanguage";

type RouteSearchPanelProps = {
  ready?: boolean;
  form: RouteSearchFormState;
  savedRoutes: SavedRoutesState;
  status: RouteSearchStatus;
  problem: RouteSearchProblem | null;
  found: RouteSearchResult | null;
  options: RouteOption[];
  selectedIndex: number;
  onSelectOption: (index: number) => void;
  onSheetRest: (height: number) => void;
};

export function RouteSearchPanel({
  ready = true,
  form,
  savedRoutes,
  status,
  problem,
  found,
  options,
  selectedIndex,
  onSelectOption,
  onSheetRest,
}: RouteSearchPanelProps) {
  const { t } = useLanguage();
  const {
    expanded,
    setExpanded,
    showSummary,
    edit,
    sheet,
    settings,
    sheetHidden,
    containerRef,
    headRef,
    onHeadFocus,
  } = useRouteSearchPanel({
    ready,
    status,
    query: form.query,
    picking: form.picking !== null,
    onSheetRest,
  });

  const contentClass = `transition-opacity duration-200 ${
    settings.open ? "opacity-0" : ""
  }`;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10"
    >
      <div
        inert={sheetHidden}
        style={{ "--sheet-height": `${sheet.height}px` } as CSSProperties}
        className={`pointer-events-auto absolute max-md:inset-x-0 max-md:bottom-0 max-md:h-(--sheet-height) md:bottom-[30px] md:left-3 md:w-80 md:transition-[top] md:duration-500 md:ease-out ${
          sheet.dragging
            ? ""
            : "max-md:transition-[height,translate] max-md:duration-300 max-md:ease-out"
        } ${sheetHidden ? "max-md:translate-y-[calc(100%+64px)]" : ""} ${
          expanded ? "md:top-[68px]" : "md:top-[calc(100%-82px)]"
        }`}
      >
        <SettingsButton open={settings.open} onClick={settings.toggle} />

        <div
          onClick={!expanded ? () => setExpanded(true) : undefined}
          role={!expanded ? "button" : undefined}
          aria-label={!expanded ? t.expandSearch : undefined}
          tabIndex={!expanded ? 0 : undefined}
          className={`relative flex h-full flex-col overflow-hidden border border-white/10 bg-[#23262e]/75 shadow-xl shadow-black/50 backdrop-blur-2xl max-md:rounded-t-3xl max-md:border-b-0 max-md:bg-[#23262e]/90 md:rounded-3xl ${
            expanded ? "" : "cursor-pointer"
          }`}
        >
          <CollapsedSummary route={found} visible={!expanded} />

          <div
            ref={headRef}
            onFocus={onHeadFocus}
            onPointerDown={sheet.onPointerDown}
            className="flex shrink-0 flex-col max-md:touch-none max-md:pb-3"
          >
            <SheetHandle onClick={sheet.cycleSnap} />

            <div
              inert={settings.open}
              className={`flex flex-col ${contentClass}`}
            >
              <CollapsibleRow
                expanded={expanded}
                order={0}
                className="max-md:hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label={t.closeSearch}
                  className="flex h-8 w-full cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-neutral-100"
                >
                  <ChevronDownGlyph />
                </button>
              </CollapsibleRow>

              {showSummary ? (
                <SearchSummary
                  origin={placeLabel(form.query.origin, t)}
                  destination={placeLabel(form.query.destination, t)}
                  time={describeTime(form.query.when, t)}
                  onEdit={edit}
                />
              ) : (
                <RouteSearchForm
                  form={form}
                  expanded={expanded}
                  searching={status === "loading"}
                />
              )}

              {status === "error" && problem && (
                <p className="mx-5 mt-3 shrink-0 rounded-2xl bg-[#2a1f21] px-4 py-3 text-xs text-[#ff8a80] max-md:mx-4">
                  {describeProblem(problem, t)}
                </p>
              )}
            </div>
          </div>

          <div
            inert={settings.open}
            className={`min-h-0 flex-1 overflow-y-auto overscroll-contain transition-opacity duration-300 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
              expanded && !settings.open
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <div className="space-y-2 px-4 pt-px pb-4 empty:p-0 empty:pt-2 md:px-5 md:pt-3 md:pb-5 md:empty:pt-5">
              {status === "loading" && <RouteOptionSkeletons />}
              {(status === "idle" || status === "error") && (
                <SavedRoutes
                  routes={savedRoutes.routes}
                  onPick={form.runSaved}
                  onToggleFavorite={savedRoutes.toggleFavorite}
                />
              )}
              {status === "success" && found && (
                <div
                  className={`space-y-2 transition-opacity duration-200 ${
                    form.isChanged ? "opacity-40" : ""
                  }`}
                >
                  <ResultsToolbar
                    count={options.length}
                    sharePath={toConnectionUrl(found, options[selectedIndex])}
                    favorite={savedRoutes.routes.some(
                      (route) => route.favorite && isSameRoute(route, found),
                    )}
                    onToggleFavorite={() => savedRoutes.toggleFavorite(found)}
                  />
                  <RouteOptionList
                    found={found}
                    selectedIndex={selectedIndex}
                    onSelect={onSelectOption}
                  />
                </div>
              )}
            </div>
          </div>

          {settings.open && (
            <SettingsPanel onHeadPointerDown={sheet.onPointerDown} />
          )}
        </div>
      </div>
    </div>
  );
}
