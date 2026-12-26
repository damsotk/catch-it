"use client";

import { useState, type CSSProperties } from "react";
import { PragueMap } from "@/features/map";
import {
  MapPickBanner,
  RouteLayer,
  RouteSearchPanel,
  useRouteFromUrl,
  useRouteSearch,
  useRouteSearchForm,
  useSavedRoutes,
  useSelectedRouteOption,
} from "@/features/route-search";
import { StopsLayer } from "@/features/stops";
import { useDocumentLanguage } from "@/lib/useLanguage";

const NO_OPTIONS: never[] = [];

export default function Home() {
  useDocumentLanguage();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);
  const savedRoutes = useSavedRoutes();
  const { status, result, problem, search, reset } = useRouteSearch(
    savedRoutes.remember,
  );
  const form = useRouteSearchForm({
    found: result,
    hasSavedRoutes: savedRoutes.routes.length > 0,
    onSearch: search,
    onReset: reset,
  });
  useRouteFromUrl(form.run);
  const options = result?.options ?? NO_OPTIONS;
  const { selectedOption, selectedIndex, selectOption } =
    useSelectedRouteOption(options);

  const shownOption = form.picking ? null : selectedOption;

  return (
    <main
      className="relative h-dvh w-dvw overflow-hidden"
      style={
        {
          "--map-bottom-inset": `${form.picking ? 0 : sheetHeight}px`,
        } as CSSProperties
      }
    >
      <PragueMap onLoad={() => setMapLoaded(true)}>
        <StopsLayer
          hidden={shownOption !== null}
          picking={form.picking}
          onPickStop={form.pickPlace}
        />
        {shownOption && (
          <RouteLayer legs={shownOption.legs} bottomInset={sheetHeight} />
        )}
      </PragueMap>

      {form.picking && (
        <MapPickBanner field={form.picking} onCancel={form.cancelPicking} />
      )}

      <RouteSearchPanel
        ready={mapLoaded}
        form={form}
        savedRoutes={savedRoutes}
        status={status}
        problem={problem}
        found={result}
        options={options}
        selectedIndex={selectedIndex}
        onSelectOption={selectOption}
        onSheetRest={setSheetHeight}
      />
    </main>
  );
}
