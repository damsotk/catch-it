import { useState } from "react";
import type { SheetSnap } from "./useBottomSheet";

type UseSettingsOptions = {
  snap: SheetSnap;
  setSnap: (snap: SheetSnap) => void;
  onOpen: () => void;
};

export function useSettings({ snap, setSnap, onOpen }: UseSettingsOptions) {
  const [open, setOpen] = useState(false);
  const [snapBefore, setSnapBefore] = useState(snap);

  const toggle = () => {
    if (open) {
      setSnap(snapBefore);
      setOpen(false);
      return;
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setSnapBefore(snap);
    setSnap("half");
    setOpen(true);
    onOpen();
  };

  return { open, toggle, dismiss: () => setOpen(false) };
}
