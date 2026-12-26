import { CloseGlyph, SettingsGlyph } from "@/components/ui/icons";
import { useLanguage } from "@/lib/useLanguage";

type SettingsButtonProps = {
  open: boolean;
  onClick: () => void;
};

export function SettingsButton({ open, onClick }: SettingsButtonProps) {
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={open ? t.closeSettings : t.openSettings}
      className="absolute bottom-full left-0 mb-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#23262e]/90 text-neutral-200 shadow-xl shadow-black/50 backdrop-blur-2xl transition-colors hover:text-white max-md:left-3"
    >
      {open ? <CloseGlyph /> : <SettingsGlyph />}
    </button>
  );
}
