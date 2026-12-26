import { SwapGlyph } from "@/components/ui/icons";
import { useLanguage } from "@/lib/useLanguage";

export function SwapButton({ onClick }: { onClick: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t.swap}
      className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#2c3234] text-neutral-200 transition-colors hover:bg-[#3a4144]"
    >
      <SwapGlyph />
    </button>
  );
}
