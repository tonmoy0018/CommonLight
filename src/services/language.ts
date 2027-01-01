import { getLocales } from 'expo-localization';
import type { SQLiteDatabase } from 'expo-sqlite';

import { pickLanguage } from '@/i18n';
import { getLanguagePreference } from '@/services/settings';
import type { Language } from '@/types/language';

/** The language to use where there is no screen, such as in notifications. */
export function getCurrentLanguage(db: SQLiteDatabase): Language {
  return pickLanguage(getLanguagePreference(db), getPhoneLanguages());
}

/** The phone's languages, with the one its owner prefers first. */
export function getPhoneLanguages(): (string | null)[] {
  return getLocales().map((locale) => locale.languageCode);
}
