import type { SQLiteDatabase } from 'expo-sqlite';

import {
  APPEARANCE_PREFERENCES,
  type AppearancePreference,
} from '@/types/settings';

const APPEARANCE_KEY = 'appearance';

/** Reads synchronously so the first screen is drawn in the right colours. */
export function getAppearancePreference(
  db: SQLiteDatabase,
): AppearancePreference {
  const row = db.getFirstSync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    APPEARANCE_KEY,
  );
  return (
    APPEARANCE_PREFERENCES.find((option) => option === row?.value) ?? 'system'
  );
}

export async function saveAppearancePreference(
  db: SQLiteDatabase,
  preference: AppearancePreference,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
    APPEARANCE_KEY,
    preference,
  );
}
