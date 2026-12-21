import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { PHONE_QUERY } from "@/lib/useMediaQuery";

const ZOOM_OUT_BY = 0.7;
const ZOOM_OUT_MS = 450;
const ZOOM_IN_MS = 650;
const MIN_PICK_ZOOM = 14.5;

export function useMapNudge(active: boolean) {
  const { current: map } = useMap();

  useEffect(() => {
    if (!active || !map) return;

    const zoom = map.getZoom();
    const target = Math.max(zoom, MIN_PICK_ZOOM);
    const zoomIn = () => map.easeTo({ zoom: target, duration: ZOOM_IN_MS });

    if (window.matchMedia(PHONE_QUERY).matches) {
      if (target !== zoom) zoomIn();
      return;
    }

    map.easeTo({ zoom: zoom - ZOOM_OUT_BY, duration: ZOOM_OUT_MS });
    const timer = setTimeout(zoomIn, ZOOM_OUT_MS);
    return () => clearTimeout(timer);
  }, [active, map]);
}
