import type { SQLiteDatabase } from 'expo-sqlite';

import { getExtraTimes } from '@/services/extra-messages';
import { getReligions } from '@/services/messages';
import { syncNotifications } from '@/services/notifications';
import {
  changeSchedulePreferences,
  getSchedulePreferences,
} from '@/services/schedule';
import type { TimeOfDay } from '@/types/notifications';
import { toDateKey } from '@/utils/local-date';

/** The choices that are part of the paid version. */
export type PersonalChoices = {
  religionIds: string[];
  extraTimes: TimeOfDay[];
};

/** Lists the religions in the order of the app, and the saved choices. */
export async function getPersonalChoices(db: SQLiteDatabase) {
  const allIds = (await getReligions(db)).map((religion) => religion.id);
  const { religionIds } = await getSchedulePreferences(db);
  const saved: PersonalChoices = {
    religionIds: religionIds ?? allIds,
    extraTimes: await getExtraTimes(db),
  };
  return { allIds, saved };
}

/**
 * Saves the choices and rebooks the notifications. Religions change from
 * tomorrow. A new extra message can already arrive today.
 */
export async function savePersonalChoices(
  db: SQLiteDatabase,
  choices: PersonalChoices,
): Promise<void> {
  await changeSchedulePreferences(db, choices, toDateKey(new Date()));
  await syncNotifications(db);
}
