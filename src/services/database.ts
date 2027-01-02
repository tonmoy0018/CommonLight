import type { SQLiteDatabase } from 'expo-sqlite';

import { loadContent } from '@/services/content-loader';
import { ensureSchedule } from '@/services/schedule';
import { runTransaction } from '@/services/transactions';
import { toDateKey } from '@/utils/local-date';

/**
 * Database changes, oldest first. The phone remembers how many it has applied.
 * Never edit or reorder an entry that has been released: add a new one instead.
 */
const MIGRATIONS = [
  `CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );`,

  `CREATE TABLE religions (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    position INTEGER NOT NULL
  );

  CREATE TABLE translations (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    translator TEXT NOT NULL,
    year INTEGER,
    language TEXT NOT NULL
  );

  CREATE TABLE messages (
    id TEXT PRIMARY KEY NOT NULL,
    religion_id TEXT NOT NULL REFERENCES religions (id),
    concept TEXT NOT NULL,
    short_message TEXT NOT NULL,
    full_text TEXT NOT NULL,
    text_kind TEXT NOT NULL CHECK (text_kind IN ('direct_quote', 'paraphrase')),
    source_reference TEXT NOT NULL,
    translation_id TEXT REFERENCES translations (id),
    explanation TEXT NOT NULL,
    slot TEXT NOT NULL CHECK (slot IN ('morning', 'night')),
    verification_status TEXT NOT NULL
      CHECK (verification_status IN ('needs_review', 'text_checked', 'reviewed')),
    verification_note TEXT,
    position INTEGER NOT NULL,
    CHECK (text_kind = 'paraphrase' OR translation_id IS NOT NULL)
  );

  CREATE INDEX messages_by_religion ON messages (religion_id, slot, position);

  CREATE TABLE weekly_plan (
    day_index INTEGER NOT NULL CHECK (day_index BETWEEN 0 AND 6),
    slot TEXT NOT NULL CHECK (slot IN ('morning', 'night')),
    religion_id TEXT NOT NULL REFERENCES religions (id),
    PRIMARY KEY (day_index, slot),
    UNIQUE (day_index, religion_id)
  );

  CREATE TABLE favourites (
    message_id TEXT PRIMARY KEY NOT NULL
      REFERENCES messages (id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );`,

  `CREATE TABLE scheduled_messages (
    date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    slot TEXT NOT NULL CHECK (slot IN ('morning', 'night')),
    message_id TEXT NOT NULL REFERENCES messages (id) ON DELETE CASCADE,
    PRIMARY KEY (date, slot)
  );

  CREATE INDEX scheduled_by_message ON scheduled_messages (message_id, date);`,

  `ALTER TABLE religions ADD COLUMN kind TEXT NOT NULL DEFAULT 'religion'
    CHECK (kind IN ('religion', 'philosophy'));`,

  `ALTER TABLE messages ADD COLUMN simple_text TEXT;`,

  `CREATE TABLE extra_messages (
    date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    time TEXT NOT NULL CHECK (time GLOB '[0-9][0-9]:[0-9][0-9]'),
    message_id TEXT NOT NULL REFERENCES messages (id) ON DELETE CASCADE,
    PRIMARY KEY (date, time)
  );

  CREATE INDEX extra_by_message ON extra_messages (message_id, date);`,
];

/** Prepares the tables, teachings and schedule before the first screen appears. */
export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  // SQLite only enforces links between tables when asked, on every connection.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await migrateDatabase(db);
  await loadContent(db);
  await ensureSchedule(db, toDateKey(new Date()));
}

/** Creates the tables on first launch and updates them after app upgrades. */
async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  for (const [index, change] of MIGRATIONS.entries()) {
    // A transaction means a failed change is undone instead of half-applied.
    await runTransaction(db, async () => {
      const row = await db.getFirstAsync<{ user_version: number }>(
        'PRAGMA user_version',
      );
      if ((row?.user_version ?? 0) > index) return;
      await db.execAsync(change);
      await db.execAsync(`PRAGMA user_version = ${index + 1}`);
    });
  }
}
