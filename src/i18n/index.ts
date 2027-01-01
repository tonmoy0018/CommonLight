import { bn } from '@/i18n/bn';
import { type AppText, en } from '@/i18n/en';
import {
  type Language,
  type LanguagePreference,
  LANGUAGES,
} from '@/types/language';

export type { AppText };

const TEXTS: Record<Language, AppText> = { en, bn };

/** Returns every word of the interface in one language. */
export function getText(language: Language): AppText {
  return TEXTS[language];
}

/**
 * Picks the language to show. "system" uses the first of the phone's languages
 * that the app has, and English if it has none of them.
 */
export function pickLanguage(
  preference: LanguagePreference,
  phoneLanguages: (string | null)[],
): Language {
  if (preference !== 'system') return preference;
  for (const code of phoneLanguages) {
    const match = LANGUAGES.find((language) => language === code);
    if (match) return match;
  }
  return 'en';
}
