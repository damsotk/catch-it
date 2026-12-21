import { useEffect, useState } from "react";
import { PHONE_QUERY } from "@/lib/useMediaQuery";

const NOTICE_MS = 2000;

// Opens the system share sheet on phones and copies the link elsewhere.
export function useShareLink() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async (path: string) => {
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
      // Closing the share sheet is not a failure.
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      window.prompt("Copy this link:", url);
    }
  };

  return { copied, share };
}
