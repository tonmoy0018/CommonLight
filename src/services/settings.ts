import type { SQLiteDatabase } from 'expo-sqlite';

import { LANGUAGE_PREFERENCES, type LanguagePreference } from '@/types/language';
import {
  APPEARANCE_PREFERENCES,
  type AppearancePreference,
} from '@/types/settings';

const APPEARANCE_KEY = 'appearance';
const LANGUAGE_KEY = 'language';

/** Reads synchronously so the first screen is drawn in the right colours. */
export function getAppearancePreference(
  db: SQLiteDatabase,
): AppearancePreference {
  const saved = readSettingNow(db, APPEARANCE_KEY);
  return APPEARANCE_PREFERENCES.find((option) => option === saved) ?? 'system';
}

/** Reads synchronously so the first screen is drawn in the right language. */
export function getLanguagePreference(db: SQLiteDatabase): LanguagePreference {
  const saved = readSettingNow(db, LANGUAGE_KEY);
  return LANGUAGE_PREFERENCES.find((option) => option === saved) ?? 'system';
}

export async function saveAppearancePreference(
  db: SQLiteDatabase,
  preference: AppearancePreference,
): Promise<void> {
  await writeSetting(db, APPEARANCE_KEY, preference);
}

export async function saveLanguagePreference(
  db: SQLiteDatabase,
  preference: LanguagePreference,
): Promise<void> {
  await writeSetting(db, LANGUAGE_KEY, preference);
}

function readSettingNow(db: SQLiteDatabase, key: string): string | null {
  const row = db.getFirstSync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function readSetting(
  db: SQLiteDatabase,
  key: string,
): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function writeSetting(
  db: SQLiteDatabase,
  key: string,
  value: string,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}
