import { useEffect, useState, type PointerEvent, type RefObject } from "react";
import { useElementHeight } from "./useElementHeight";

export type SheetSnap = "search" | "half" | "full";

const SNAPS: SheetSnap[] = ["search", "half", "full"];
const TOP_GAP_PX = 12;
const DRAG_THRESHOLD_PX = 6;
// How far a flick carries the sheet, in milliseconds of its speed.
const FLICK_MS = 180;

type UseBottomSheetOptions = {
  enabled: boolean;
  containerRef: RefObject<HTMLElement | null>;
  // Always visible part; its height is the lowest position of the sheet.
  headRef: RefObject<HTMLElement | null>;
  // Reports how much of the map the resting sheet covers (0 when disabled).
  onRest: (height: number) => void;
};

export function useBottomSheet({
  enabled,
  containerRef,
  headRef,
  onRest,
}: UseBottomSheetOptions) {
  const containerHeight = useElementHeight(containerRef);
  const headHeight = useElementHeight(headRef);

  const [snap, setSnap] = useState<SheetSnap>("search");
  const [dragHeight, setDragHeight] = useState<number | null>(null);

  const full = containerHeight - TOP_GAP_PX;
  const search = Math.min(headHeight, full);
  const half = Math.max(search, Math.round(containerHeight / 2));
  const heights: Record<SheetSnap, number> = { search, half, full };

  // A full sheet hides the map, so the map keeps the half-open layout.
  const coveredHeight = snap === "full" ? half : heights[snap];

  useEffect(() => {
    if (!enabled) onRest(0);
    else if (headHeight > 0) onRest(coveredHeight);
  }, [coveredHeight, enabled, headHeight, onRest]);

  const nearestSnap = (height: number) => {
    const distance = (name: SheetSnap) => Math.abs(heights[name] - height);
    return SNAPS.reduce((best, name) =>
      distance(name) < distance(best) ? name : best,
    );
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.button !== 0) return;

    const head = event.currentTarget;
    const { pointerId, clientY: startY } = event;
    const startHeight = heights[snap];

    let height = startHeight;
    let lastY = startY;
    let lastTime = event.timeStamp;
    let speed = 0;
    let moving = false;

    const onMove = (move: globalThis.PointerEvent) => {
      if (move.pointerId !== pointerId) return;

      const moved = startY - move.clientY;
      if (!moving) {
        if (Math.abs(moved) < DRAG_THRESHOLD_PX) return;
        moving = true;
        // Captured events no longer reach the button or input under the
        // finger, so a drag never ends as a tap.
        head.setPointerCapture(pointerId);
      }

      const elapsed = move.timeStamp - lastTime;
      if (elapsed > 0) {
        speed = (lastY - move.clientY) / elapsed;
        lastY = move.clientY;
        lastTime = move.timeStamp;
      }

      height = Math.min(full, Math.max(search, startHeight + moved));
      setDragHeight(height);
    };

    const onEnd = (end: globalThis.PointerEvent) => {
      if (end.pointerId !== pointerId) return;

      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);

      if (moving) setSnap(nearestSnap(height + speed * FLICK_MS));
      setDragHeight(null);
    };

    // On the window, because a fast mouse leaves the sheet between two events.
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  };

  const cycleSnap = () =>
    setSnap((current) => SNAPS[(SNAPS.indexOf(current) + 1) % SNAPS.length]);

  return {
    snap,
    setSnap,
    cycleSnap,
    height: dragHeight ?? heights[snap],
    dragging: dragHeight !== null,
    onPointerDown,
  };
}
