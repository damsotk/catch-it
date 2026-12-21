import { useCallback, useSyncExternalStore } from "react";

const CHANGE_EVENT = "stored-text-change";

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    // Storage can be blocked by the browser; the app works without it.
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  // "storage" only fires in the other tabs.
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useStoredText(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );

  const update = useCallback(
    (change: (current: string | null) => string) =>
      write(key, change(read(key))),
    [key],
  );

  return [value, update] as const;
}
