import type { SQLiteDatabase } from 'expo-sqlite';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/**
 * A real in-memory SQLite database offering the expo-sqlite functions that the
 * app's services use, so the same code can be tested without a phone.
 */
export function createTestDatabase(): SQLiteDatabase {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });

  const adapter = {
    async execAsync(sql: string) {
      db.exec(sql);
    },
    async runAsync(sql: string, values: SQLInputValue[] = []) {
      return db.prepare(sql).run(...values);
    },
    async getFirstAsync(sql: string, values: SQLInputValue[] = []) {
      return db.prepare(sql).get(...values) ?? null;
    },
    async getAllAsync(sql: string, values: SQLInputValue[] = []) {
      return db.prepare(sql).all(...values);
    },
    async withTransactionAsync(task: () => Promise<void>) {
      db.exec('BEGIN');
      try {
        await task();
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
  return adapter as unknown as SQLiteDatabase;
}
