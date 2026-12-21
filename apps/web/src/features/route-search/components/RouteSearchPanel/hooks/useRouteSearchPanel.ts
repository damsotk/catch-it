import { useRef, useState, type FocusEvent } from "react";
import type { RouteSearchRequest } from "@catch-it/core";
import type { RouteSearchStatus } from "@/features/route-search/hooks/useRouteSearch";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { useBottomSheet } from "./useBottomSheet";
import { usePanelReveal } from "./usePanelReveal";
import { useRouteSearchForm } from "./useRouteSearchForm";

type UseRouteSearchPanelOptions = {
  ready: boolean;
  status: RouteSearchStatus;
  onSearch: (request: RouteSearchRequest) => void;
  onSelectOption: (index: number) => void;
  onSheetRest: (height: number) => void;
};

// On desktop the panel is a collapsible card, on phones a bottom sheet that
// swaps the form for a one-line summary once there is something to show.
export function useRouteSearchPanel({
  ready,
  status,
  onSearch,
  onSelectOption,
  onSheetRest,
}: UseRouteSearchPanelOptions) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const { expanded, setExpanded } = usePanelReveal(ready);
  const [editing, setEditing] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const sheet = useBottomSheet({
    enabled: isPhone,
    containerRef,
    headRef,
    onRest: onSheetRest,
  });

  const form = useRouteSearchForm((request) => {
    // Puts the on-screen keyboard away.
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setEditing(false);
    sheet.setSnap("half");
    onSearch(request);
  });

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
    showSummary: isPhone && !editing && status !== "error",
    edit: () => setEditing(true),
    form,
    selectOption,
    sheet,
    containerRef,
    headRef,
    onHeadFocus,
  };
}
