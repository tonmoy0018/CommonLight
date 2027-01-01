import type { SQLiteDatabase } from 'expo-sqlite';

import {
  CONTENT_VERSION,
  MESSAGES,
  RELIGIONS,
  TRANSLATIONS,
  WEEKLY_PLAN,
} from '@/content';
import { saveMessage } from '@/services/messages';

const VERSION_KEY = 'content_version';

/**
 * Copies the teachings bundled with the app into SQLite. It only does work on
 * first launch and after an update that changed the content.
 */
export async function loadContent(db: SQLiteDatabase): Promise<void> {
  const saved = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [VERSION_KEY],
  );
  if (saved?.value === String(CONTENT_VERSION)) return;

  // All or nothing: a failure leaves the previous content untouched.
  await db.withTransactionAsync(async () => {
    for (const [position, religion] of RELIGIONS.entries()) {
      await db.runAsync(
        `INSERT INTO religions (id, name, kind, position) VALUES (?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name, kind = excluded.kind,
           position = excluded.position`,
        [religion.id, religion.name, religion.kind, position],
      );
    }

    for (const translation of TRANSLATIONS) {
      await db.runAsync(
        `INSERT INTO translations (id, title, translator, year, language)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           title = excluded.title, translator = excluded.translator,
           year = excluded.year, language = excluded.language`,
        [
          translation.id,
          translation.title,
          translation.translator ?? '', // This column cannot be empty.
          translation.year,
          translation.language,
        ],
      );
    }

    for (const message of MESSAGES) {
      await saveMessage(db, message);
    }
    // A teaching withdrawn from the app must also leave people's phones.
    await db.runAsync(
      'DELETE FROM messages WHERE id NOT IN (SELECT value FROM json_each(?))',
      [JSON.stringify(MESSAGES.map((message) => message.id))],
    );

    await db.runAsync('DELETE FROM weekly_plan');
    for (const entry of WEEKLY_PLAN) {
      await db.runAsync(
        'INSERT INTO weekly_plan (day_index, slot, religion_id) VALUES (?, ?, ?)',
        [entry.dayIndex, entry.slot, entry.religionId],
      );
    }
    // Nothing refers to a withdrawn religion any more, so it can go too.
    await db.runAsync(
      'DELETE FROM religions WHERE id NOT IN (SELECT value FROM json_each(?))',
      [JSON.stringify(RELIGIONS.map((religion) => religion.id))],
    );

    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [VERSION_KEY, String(CONTENT_VERSION)],
    );
  });
}
