"use client";

import { useState, type CSSProperties } from "react";
import { PragueMap } from "@/features/map";
import {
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
    hasResults: result !== null,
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

  return (
    <main
      className="relative h-dvh w-dvw overflow-hidden"
      style={{ "--map-bottom-inset": `${sheetHeight}px` } as CSSProperties}
    >
      <PragueMap onLoad={() => setMapLoaded(true)}>
        <StopsLayer
          hidden={selectedOption !== null}
          onPickStop={form.pickPlace}
        />
        {selectedOption && (
          <RouteLayer legs={selectedOption.legs} bottomInset={sheetHeight} />
        )}
      </PragueMap>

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
