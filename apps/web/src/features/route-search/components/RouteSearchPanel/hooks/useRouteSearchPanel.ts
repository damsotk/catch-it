import { useRef, useState, type FocusEvent } from "react";
import type { RouteSearchStatus } from "@/features/route-search/hooks/useRouteSearch";
import type { RouteQuery } from "@/features/route-search/hooks/useRouteSearchForm";
import { preventFocusScroll } from "@/lib/preventFocusScroll";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { useBottomSheet } from "./useBottomSheet";
import { useElementHeight } from "./useElementHeight";
import { usePanelReveal } from "./usePanelReveal";
import { useSettings } from "./useSettings";

type UseRouteSearchPanelOptions = {
  ready: boolean;
  status: RouteSearchStatus;
  query: RouteQuery;
  picking: boolean;
  onSheetRest: (height: number) => void;
};

export function useRouteSearchPanel({
  ready,
  status,
  query,
  picking,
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

  const settings = useSettings({
    snap: sheet.snap,
    setSnap: sheet.setSnap,
    onOpen: () => setExpanded(true),
  });

  if (query !== seenQuery) {
    setSeenQuery(query);
    settings.dismiss();
    setExpanded(true);
  }

  if (picking !== seenPicking) {
    setSeenPicking(picking);
    settings.dismiss();
    setEditing(status !== "success");
    sheet.setSnap(status === "success" ? "half" : "search");
  }

  if (status !== seenStatus) {
    setSeenStatus(status);
    if (status === "loading") {
      setEditing(false);
      setExpanded(true);
      sheet.setSnap("half");
    }
    if (status === "idle") sheet.setSnap("half");
  }

  const onHeadFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.target.role !== "combobox") return;
    if (isPhone) preventFocusScroll(event.target);
    sheet.setSnap("full");
  };

  return {
    expanded: isPhone || expanded,
    setExpanded,
    showSummary:
      isPhone && !editing && (status === "loading" || status === "success"),
    edit: () => setEditing(true),
    sheet,
    settings,
    sheetHidden: isPhone && picking,
    containerRef,
    headRef,
    onHeadFocus,
  };
}
