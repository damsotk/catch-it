import { ShareGlyph } from "@/components/ui/icons";
import { useShareLink } from "../hooks/useShareLink";

export function ShareButton({ path }: { path: string }) {
  const { copied, share } = useShareLink();

  return (
    <button
      type="button"
      onClick={() => share(path)}
      aria-label="Share this connection"
      className="flex h-11 min-w-11 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-neutral-100"
    >
      {copied ? (
        <span role="status" className="px-1 text-xs font-semibold">
          Link copied
        </span>
      ) : (
        <ShareGlyph />
      )}
    </button>
  );
}
