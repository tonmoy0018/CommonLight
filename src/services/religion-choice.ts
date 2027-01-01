import type { SQLiteDatabase } from 'expo-sqlite';

import { syncNotifications } from '@/services/notifications';
import { changeSchedulePreferences } from '@/services/schedule';
import { toDateKey } from '@/utils/local-date';

/**
 * Saves which religions someone wants to hear from, or null for all of them.
 * The schedule changes from tomorrow, and so do the booked notifications.
 *
 * No screen uses this yet: choosing religions will be part of the paid version.
 */
export async function chooseReligions(
  db: SQLiteDatabase,
  religionIds: string[] | null,
): Promise<void> {
  await changeSchedulePreferences(db, { religionIds }, toDateKey(new Date()));
  await syncNotifications(db);
}
