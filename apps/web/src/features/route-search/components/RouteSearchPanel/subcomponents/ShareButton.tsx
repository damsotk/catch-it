import { ShareGlyph } from "@/components/ui/icons";
import { useShareLink } from "../hooks/useShareLink";
import { useLanguage } from "@/lib/useLanguage";

export function ShareButton({ path }: { path: string }) {
  const { t } = useLanguage();
  const { copied, share } = useShareLink();

  return (
    <button
      type="button"
      onClick={() => share(path, t.copyLink)}
      aria-label={t.share}
      className="flex h-12 min-w-12 md:h-11 md:min-w-11 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-neutral-100"
    >
      {copied ? (
        <span role="status" className="px-1 text-xs font-semibold">
          {t.linkCopied}
        </span>
      ) : (
        <ShareGlyph />
      )}
    </button>
  );
}
