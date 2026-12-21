import { useRef, useState, type FocusEvent } from "react";
import type { RouteSearchStatus } from "@/features/route-search/hooks/useRouteSearch";
import type { RouteQuery } from "@/features/route-search/hooks/useRouteSearchForm";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { useBottomSheet } from "./useBottomSheet";
import { useElementHeight } from "./useElementHeight";
import { usePanelReveal } from "./usePanelReveal";

type UseRouteSearchPanelOptions = {
  ready: boolean;
  status: RouteSearchStatus;
  query: RouteQuery;
  picking: boolean;
  onSelectOption: (index: number) => void;
  onSheetRest: (height: number) => void;
};

// On desktop the panel is a collapsible card, on phones a bottom sheet that
// swaps the form for a one-line summary once there is something to show.
export function useRouteSearchPanel({
  ready,
  status,
  query,
  picking,
  onSelectOption,
  onSheetRest,
}: UseRouteSearchPanelOptions) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const { expanded, setExpanded } = usePanelReveal(ready);
  const [editing, setEditing] = useState(true);
  const [seenStatus, setSeenStatus] = useState(status);
  const [seenQuery, setSeenQuery] = useState(query);
  const [seenPicking, setSeenPicking] = useState(picking);

  const containerRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const containerHeight = useElementHeight(containerRef);
  const headHeight = useElementHeight(headRef);

  const sheet = useBottomSheet({
    enabled: isPhone,
    containerHeight,
    headHeight,
    onRest: onSheetRest,
  });

  // Shows the form when it is being filled from the map.
  if (query !== seenQuery) {
    setSeenQuery(query);
    setExpanded(true);
  }

  // Comes back from the map the way it looks best at that moment.
  if (picking !== seenPicking) {
    setSeenPicking(picking);
    setEditing(status !== "success");
    sheet.setSnap(status === "success" ? "half" : "search");
  }

  // Every search makes room for its results, whichever control started it.
  if (status !== seenStatus) {
    setSeenStatus(status);
    if (status === "loading") {
      setEditing(false);
      setExpanded(true);
      sheet.setSnap("half");
    }
    if (status === "idle") sheet.setSnap("half");
  }

  const selectOption = (index: number) => {
    onSelectOption(index);
    // The full sheet covers the map with the route just picked.
    if (sheet.snap === "full") sheet.setSnap("half");
  };

  // Leaves room for the suggestions above the on-screen keyboard.
  const onHeadFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.target.role === "combobox") sheet.setSnap("full");
  };

  return {
    expanded: isPhone || expanded,
    setExpanded,
    showSummary:
      isPhone && !editing && (status === "loading" || status === "success"),
    edit: () => setEditing(true),
    selectOption,
    sheet,
    sheetHidden: isPhone && picking,
    containerRef,
    headRef,
    onHeadFocus,
  };
}
