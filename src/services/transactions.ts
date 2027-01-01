import type { SQLiteDatabase } from 'expo-sqlite';

let lastTask: Promise<void> = Promise.resolve();

/**
 * Runs a group of database changes that are either all saved or all undone.
 * Groups wait for each other across the whole app, because SQLite allows only one
 * at a time. The phone can restart the screen while the app is running, and then
 * the old and the new screen share one connection for a moment.
 *
 * Never start one group inside another: it would wait for itself forever.
 */
export function runTransaction(
  db: SQLiteDatabase,
  task: () => Promise<void>,
): Promise<void> {
  const current = lastTask
    .catch(() => undefined) // An earlier failure must not block this one.
    .then(() => db.withTransactionAsync(task));
  lastTask = current;
  return current;
}
