import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { getRouteBounds, type RouteLeg } from "@catch-it/core";

const DESKTOP_PADDING = { top: 64, right: 64, bottom: 64, left: 352 };
const PHONE_PADDING = { top: 40, right: 40, bottom: 40, left: 40 };
const FIT_DURATION_MS = 800;

// `bottomInset` is the part of the map covered by the phone bottom sheet.
export function useFitRouteBounds(legs: RouteLeg[], bottomInset: number) {
  const { current: map } = useMap();

  useEffect(() => {
    const bounds = getRouteBounds(legs);
    if (!map || !bounds) return;

    const padding =
      bottomInset > 0
        ? { ...PHONE_PADDING, bottom: PHONE_PADDING.bottom + bottomInset }
        : DESKTOP_PADDING;

    map.fitBounds(bounds, { padding, duration: FIT_DURATION_MS });
  }, [map, legs, bottomInset]);
}
