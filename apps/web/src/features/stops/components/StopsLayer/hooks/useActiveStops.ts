import { useEffect, useState } from "react";
import type { MapMouseEvent } from "maplibre-gl";
import { useMap } from "react-map-gl/maplibre";

// The dots are far smaller than a fingertip.
const TOUCH_REACH_PX = 18;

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

    const stopAt = ({ point: { x, y } }: MapMouseEvent, reach = 0) => {
      const layers = layerIds.filter((id) => map.getLayer(id));
      if (layers.length === 0) return null;

      let nearest: number | null = null;
      let nearestDistance = Infinity;

      for (const { id, geometry } of map.queryRenderedFeatures(
        [
          [x - reach, y - reach],
          [x + reach, y + reach],
        ],
        { layers },
      )) {
        if (typeof id !== "number" || geometry.type !== "Point") continue;
        const [lon, lat] = geometry.coordinates;
        const center = map.project([lon, lat]);
        const distance = Math.hypot(center.x - x, center.y - y);
        if (distance < nearestDistance) {
          nearest = id;
          nearestDistance = distance;
        }
      }

      return nearest;
    };

    const hover = (index: number | null) => {
      canvas.style.cursor = index === null ? "" : "pointer";
      setHoveredIndex(index);
    };

    const onMove = (event: MapMouseEvent) =>
      hover(isOverMap(event) ? stopAt(event) : null);
    const onClick = (event: MapMouseEvent) => {
      if (isOverMap(event)) {
        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        setSelectedIndex(stopAt(event, isTouch ? TOUCH_REACH_PX : 0));
      }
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
