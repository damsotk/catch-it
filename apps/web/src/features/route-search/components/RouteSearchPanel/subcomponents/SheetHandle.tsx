import { useLanguage } from "@/lib/useLanguage";

export function SheetHandle({ onClick }: { onClick: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t.resizePanel}
      className="flex h-7 w-full shrink-0 items-center justify-center md:hidden"
    >
      <span className="h-1 w-9 rounded-full bg-white/30" />
    </button>
  );
}
