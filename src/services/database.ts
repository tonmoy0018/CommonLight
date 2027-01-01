import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Database changes, oldest first. The phone remembers how many it has applied.
 * Never edit or reorder an entry that has been released: add a new one instead.
 */
const MIGRATIONS = [
  `CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );`,
];

/** Creates the database on first launch and updates it after app upgrades. */
export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version',
  );
  const appliedCount = row?.user_version ?? 0;

  for (let index = appliedCount; index < MIGRATIONS.length; index += 1) {
    // A transaction means a failed change is undone instead of half-applied.
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[index]);
      await db.execAsync(`PRAGMA user_version = ${index + 1}`);
    });
  }
}
