import { useEffect, useState } from "react";
import type { MapMouseEvent } from "maplibre-gl";
import { useMap } from "react-map-gl/maplibre";

// The stop under the cursor and the one opened by a click or a tap.
export function useActiveStops(layerIds: string[]) {
  const { current: mapRef } = useMap();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;

    const canvas = map.getCanvas();

    // The map also reports events from the popups lying on top of it.
    const isOverMap = (event: MapMouseEvent) =>
      event.originalEvent.target === canvas;

    const stopAt = (event: MapMouseEvent) => {
      const layers = layerIds.filter((id) => map.getLayer(id));
      const [feature] = layers.length
        ? map.queryRenderedFeatures(event.point, { layers })
        : [];
      return typeof feature?.id === "number" ? feature.id : null;
    };

    const hover = (index: number | null) => {
      canvas.style.cursor = index === null ? "" : "pointer";
      setHoveredIndex(index);
    };

    const onMove = (event: MapMouseEvent) =>
      hover(isOverMap(event) ? stopAt(event) : null);
    const onClick = (event: MapMouseEvent) => {
      if (isOverMap(event)) setSelectedIndex(stopAt(event));
    };
    const onLeave = () => hover(null);

    map.on("mousemove", onMove);
    map.on("click", onClick);
    map.on("mouseout", onLeave);

    return () => {
      map.off("mousemove", onMove);
      map.off("click", onClick);
      map.off("mouseout", onLeave);
    };
  }, [mapRef, layerIds]);

  return {
    hoveredIndex,
    selectedIndex,
    deselect: () => setSelectedIndex(null),
  };
}
