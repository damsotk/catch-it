"use client";

import { useState, type CSSProperties } from "react";
import { PragueMap } from "@/features/map";
import {
  MapPickBanner,
  RouteLayer,
  RouteSearchPanel,
  showInUrl,
  useRouteFromUrl,
  useRouteSearch,
  useRouteSearchForm,
  useSavedRoutes,
  useSelectedRouteOption,
} from "@/features/route-search";
import { StopsLayer } from "@/features/stops";

const NO_OPTIONS: never[] = [];

export default function Home() {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(0);
  const savedRoutes = useSavedRoutes();
  const { status, result, error, search, reset } = useRouteSearch(
    savedRoutes.remember,
  );
  const form = useRouteSearchForm({
    found: result,
    hasSavedRoutes: savedRoutes.routes.length > 0,
    onSearch: (request) => {
      showInUrl(request);
      search(request);
    },
    onReset: () => {
      showInUrl(null);
      reset();
    },
  });
  useRouteFromUrl(form.run);
  const options = result?.options ?? NO_OPTIONS;
  const { selectedOption, selectedIndex, selectOption } =
    useSelectedRouteOption(options);

  // Picking a stop needs the stops back; the route waits in case it is kept.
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
        error={error}
        found={result}
        options={options}
        selectedIndex={selectedIndex}
        onSelectOption={selectOption}
        onSheetRest={setSheetHeight}
      />
    </main>
  );
}
