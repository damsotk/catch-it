import type { PointerEventHandler } from "react";
import { LANGUAGES } from "@catch-it/core";
import { CheckGlyph } from "@/components/ui/icons";
import { useLanguage } from "@/lib/useLanguage";

type SettingsPanelProps = {
  onHeadPointerDown: PointerEventHandler<HTMLElement>;
};

export function SettingsPanel({ onHeadPointerDown }: SettingsPanelProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <section
      aria-label={t.settings}
      className="absolute inset-x-0 top-7 bottom-0 flex animate-fade-in flex-col px-4 md:top-0 md:px-5 md:pt-5"
    >
      <h2
        onPointerDown={onHeadPointerDown}
        className="shrink-0 px-1 pb-4 text-lg font-semibold text-neutral-100 max-md:touch-none"
      >
        {t.settings}
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        <h3 className="px-1 pb-1.5 text-xs font-semibold text-neutral-400">
          {t.language}
        </h3>
        <ul className="overflow-hidden rounded-2xl bg-[#1f2423]">
          {LANGUAGES.map(({ code, name }) => (
            <li key={code} className="border-white/10 not-first:border-t">
              <button
                type="button"
                lang={code}
                onClick={() => setLanguage(code)}
                aria-pressed={code === language}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between px-4 text-left text-base text-neutral-100 transition-colors hover:bg-white/5 md:text-sm"
              >
                {name}
                {code === language && (
                  <span className="text-[#2ed058]">
                    <CheckGlyph />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
