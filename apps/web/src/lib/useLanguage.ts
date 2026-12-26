import { useEffect, useSyncExternalStore } from "react";
import {
  DEFAULT_LANGUAGE,
  detectLanguage,
  isLanguage,
  MESSAGES,
  type Language,
} from "@catch-it/core";
import { useStoredText } from "./useStoredText";

const STORAGE_KEY = "catch-it:language";

function subscribe(onChange: () => void) {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
}

export function useLanguage() {
  const [stored, update] = useStoredText(STORAGE_KEY);
  const detected = useSyncExternalStore(
    subscribe,
    () => detectLanguage(navigator.languages),
    () => DEFAULT_LANGUAGE,
  );
  const language = isLanguage(stored) ? stored : detected;

  return {
    language,
    t: MESSAGES[language],
    setLanguage: (next: Language) => update(() => next),
  };
}

export function useDocumentLanguage() {
  const { language } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
