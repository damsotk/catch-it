import { useEffect, useState } from "react";
import { PHONE_QUERY } from "@/lib/useMediaQuery";

const NOTICE_MS = 2000;

export function useShareLink() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async (path: string, promptText: string) => {
    const url = new URL(path, window.location.href).href;

    try {
      if (
        typeof navigator.share === "function" &&
        window.matchMedia(PHONE_QUERY).matches
      ) {
        await navigator.share({ url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      window.prompt(promptText, url);
    }
  };

  return { copied, share };
}
