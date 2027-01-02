import type { SQLiteDatabase } from 'expo-sqlite';

import type { Slot } from '@/types/content';
import type { DateKey } from '@/types/schedule';

/**
 * Picks a message that has never been scheduled. If there is none, it picks the
 * one whose nearest use is furthest away from this date.
 */
export async function pickMessage(
  db: SQLiteDatabase,
  religionId: string,
  slot: Slot,
  date: DateKey,
): Promise<string> {
  const row = await db.getFirstAsync<{ id: string }>(
    `SELECT m.id
     FROM messages m
     LEFT JOIN (
       SELECT date, message_id FROM scheduled_messages
       UNION ALL
       SELECT date, message_id FROM extra_messages
     ) s ON s.message_id = m.id
     WHERE m.religion_id = ? AND m.slot = ?
     GROUP BY m.id
     ORDER BY
       COUNT(s.date) > 0,
       MIN(ABS(julianday(s.date) - julianday(?))) DESC,
       m.position,
       m.id
     LIMIT 1`,
    [religionId, slot, date],
  );
  if (!row) throw new Error(`There are no ${slot} messages for ${religionId}`);
  return row.id;
}
