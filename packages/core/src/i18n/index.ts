import { cs } from "./cs";
import { en, type Messages } from "./en";

export type { Messages };

export type Language = "cs" | "en";

export const MESSAGES: Record<Language, Messages> = { cs, en };

export const LANGUAGES: { code: Language; name: string }[] = [
  { code: "cs", name: "Čeština" },
  { code: "en", name: "English" },
];

export const DEFAULT_LANGUAGE: Language = "en";

const SPOKEN_AS: Record<string, Language> = { cs: "cs", sk: "cs", en: "en" };

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some(({ code }) => code === value);

export function detectLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const language = SPOKEN_AS[tag.toLowerCase().split("-")[0]];
    if (language) return language;
  }
  return DEFAULT_LANGUAGE;
}
