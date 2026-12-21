"use client";

import { useMemo } from "react";
import { Source } from "react-map-gl/maplibre";
import { useStops } from "@/features/stops/hooks/useStops";
import { StopDotLayers } from "./subcomponents/StopDotLayers";
import { toStopFeatureCollection, toStopMapItems } from "./utils/stopFeatures";
import { StopLabelLayers } from "./subcomponents/StopLabelLayers";
import { StopPopup } from "./subcomponents/StopPopup";
import {
  SOURCE_ID,
  STOP_DOT_LAYER_IDS,
  STOP_GROUPS,
} from "./constants/stopStyle";
import type { StopRole } from "./subcomponents/StopPopupActions";
import { useActiveStops } from "./hooks/useActiveStops";
import { useMapNudge } from "./hooks/useMapNudge";
import { useStopIcons } from "./hooks/useStopIcons";

type StopsLayerProps = {
  hidden: boolean;
  // The end of the route the next click on the map is meant for.
  picking: StopRole | null;
  onPickStop: (role: StopRole, name: string) => void;
};

export function StopsLayer({ hidden, picking, onPickStop }: StopsLayerProps) {
  const stopsData = useStops();
  const stops = useMemo(() => toStopMapItems(stopsData), [stopsData]);
  const geojson = useMemo(() => toStopFeatureCollection(stops), [stops]);

  const iconsReady = useStopIcons(stops);
  const { hoveredIndex, selectedIndex, deselect } =
    useActiveStops(STOP_DOT_LAYER_IDS);

  useMapNudge(picking !== null);

  const visibility = hidden ? "none" : "visible";
  const stopAt = (index: number | null) =>
    hidden || index === null ? null : (stops[index] ?? null);
  const selectedStop = stopAt(selectedIndex);
  const hoveredStop =
    hoveredIndex === selectedIndex ? null : stopAt(hoveredIndex);

  const pick = (role: StopRole, name: string) => {
    deselect();
    onPickStop(role, name);
  };

  return (
    <>
      <Source id={SOURCE_ID} type="geojson" data={geojson}>
        {STOP_GROUPS.map((group) => (
          <StopDotLayers
            key={group.id}
            group={group}
            visibility={visibility}
            iconsReady={iconsReady}
          />
        ))}
        <StopLabelLayers visibility={visibility} />
      </Source>

      {selectedStop && (
        <StopPopup
          stop={selectedStop}
          roles={picking ? [picking] : undefined}
          onPick={(role) => pick(role, selectedStop.name)}
        />
      )}
      {hoveredStop && <StopPopup stop={hoveredStop} />}
    </>
  );
}
