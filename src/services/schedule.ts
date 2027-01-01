import type { SQLiteDatabase } from 'expo-sqlite';

import { getMessageById, getReligions } from '@/services/messages';
import { planWeek } from '@/services/schedule-planner';
import { readSetting, writeSetting } from '@/services/settings';
import type { Slot, WeeklyPlanEntry } from '@/types/content';
import type {
  DailyMessages,
  DateKey,
  ScheduleEntry,
  SchedulePreferences,
} from '@/types/schedule';
import { addDays, daysBetween } from '@/utils/local-date';

/** How many days, including today, are always planned. */
export const SCHEDULE_DAYS = 30;

const START_DATE_KEY = 'schedule_start_date';
const RELIGIONS_KEY = 'schedule_religions';

/**
 * Makes sure today and the following days have messages. Saved messages stay the
 * same, so it is safe to call as often as needed. The one exception is an app
 * update with a new weekly plan, which applies from tomorrow.
 */
export function ensureSchedule(
  db: SQLiteDatabase,
  today: DateKey,
): Promise<void> {
  return updateInTurn(db, async () => {
    await removeSlotsThatNoLongerFit(db, today);
    await fillMissingSlots(db, today);
  });
}

/** Reads the saved preferences. Without any, every religion is included. */
export async function getSchedulePreferences(
  db: SQLiteDatabase,
): Promise<SchedulePreferences> {
  const saved = await readSetting(db, RELIGIONS_KEY);
  const savedIds = saved ? (JSON.parse(saved) as string[] | null) : null;
  if (!savedIds) return { religionIds: null };

  // An app update may have withdrawn a religion that was chosen earlier.
  const knownIds = (await getReligions(db)).map((religion) => religion.id);
  const religionIds = savedIds.filter((id) => knownIds.includes(id));
  return { religionIds: religionIds.length > 0 ? religionIds : null };
}

/**
 * Saves new preferences and updates the schedule from tomorrow. Today, past days
 * and future slots that still fit the preferences keep their messages.
 */
export async function changeSchedulePreferences(
  db: SQLiteDatabase,
  preferences: SchedulePreferences,
  today: DateKey,
): Promise<void> {
  const religionIds = await checkReligions(db, preferences.religionIds);

  await updateInTurn(db, async () => {
    // Complete today first, so that today still follows the old preferences.
    await fillMissingSlots(db, today);
    await writeSetting(db, RELIGIONS_KEY, JSON.stringify(religionIds));
    await removeSlotsThatNoLongerFit(db, today);
    await fillMissingSlots(db, today);
  });
}

/** Lists the saved schedule in order, from one date up to another. */
export async function getSchedule(
  db: SQLiteDatabase,
  from: DateKey,
  to: DateKey = '9999-12-31',
): Promise<ScheduleEntry[]> {
  return db.getAllAsync<ScheduleEntry>(
    `SELECT
       s.date, s.slot, s.message_id AS messageId, m.religion_id AS religionId
     FROM scheduled_messages s
     JOIN messages m ON m.id = s.message_id
     WHERE s.date BETWEEN ? AND ?
     ORDER BY s.date, s.slot`,
    [from, to],
  );
}

/** Returns the saved morning and night messages for one day. */
export async function getMessagesForDate(
  db: SQLiteDatabase,
  date: DateKey,
): Promise<DailyMessages> {
  const daily: DailyMessages = { morning: null, night: null };
  for (const entry of await getSchedule(db, date, date)) {
    daily[entry.slot] = await getMessageById(db, entry.messageId);
  }
  return daily;
}

/** Clears messages after today whose religion no longer matches the plan. */
async function removeSlotsThatNoLongerFit(
  db: SQLiteDatabase,
  today: DateKey,
): Promise<void> {
  const plan = await loadPlan(db, today);
  for (const entry of await getSchedule(db, addDays(today, 1))) {
    if (entry.religionId !== plan.religionFor(entry.date, entry.slot)) {
      await db.runAsync(
        'DELETE FROM scheduled_messages WHERE date = ? AND slot = ?',
        [entry.date, entry.slot],
      );
    }
  }
}

async function fillMissingSlots(
  db: SQLiteDatabase,
  today: DateKey,
): Promise<void> {
  const plan = await loadPlan(db, today);
  const lastDate = addDays(today, SCHEDULE_DAYS - 1);
  const saved = new Set(
    (await getSchedule(db, today, lastDate)).map((e) => `${e.date} ${e.slot}`),
  );

  for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
    const date = addDays(today, offset);
    for (const slot of ['morning', 'night'] as const) {
      if (saved.has(`${date} ${slot}`)) continue;
      const messageId = await chooseMessage(
        db,
        plan.religionFor(date, slot),
        slot,
        date,
      );
      await db.runAsync(
        'INSERT INTO scheduled_messages (date, slot, message_id) VALUES (?, ?, ?)',
        [date, slot, messageId],
      );
    }
  }
}

/**
 * Picks a message that has never been scheduled. If there is none, it picks the
 * one whose nearest use is furthest away from this date.
 */
async function chooseMessage(
  db: SQLiteDatabase,
  religionId: string,
  slot: Slot,
  date: DateKey,
): Promise<string> {
  const row = await db.getFirstAsync<{ id: string }>(
    `SELECT m.id
     FROM messages m
     LEFT JOIN scheduled_messages s ON s.message_id = m.id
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

/** Loads the weekly plan, adapted to the preferences and counted from day one. */
async function loadPlan(db: SQLiteDatabase, today: DateKey) {
  let startDate = await readSetting(db, START_DATE_KEY);
  if (!startDate) {
    startDate = today;
    await writeSetting(db, START_DATE_KEY, startDate);
  }

  const standardPlan = await db.getAllAsync<WeeklyPlanEntry>(
    `SELECT day_index AS dayIndex, slot, religion_id AS religionId
     FROM weekly_plan ORDER BY day_index, slot`,
  );
  const { religionIds } = await getSchedulePreferences(db);
  const week = planWeek(standardPlan, religionIds);
  const firstDay = startDate;

  return {
    religionFor(date: DateKey, slot: Slot): string {
      const days = daysBetween(firstDay, date);
      const weekNumber = Math.floor(days / 7);
      const dayIndex = days - weekNumber * 7;
      // Every second week, morning and night trade places.
      const otherSlot = slot === 'morning' ? 'night' : 'morning';
      const planSlot = weekNumber % 2 === 0 ? slot : otherSlot;
      const entry = week.find(
        (e) => e.dayIndex === dayIndex && e.slot === planSlot,
      );
      if (!entry) throw new Error(`The weekly plan has no ${slot} ${dayIndex}`);
      return entry.religionId;
    },
  };
}

/** Checks the choice and puts it in a standard order. Choosing all means null. */
async function checkReligions(
  db: SQLiteDatabase,
  chosenIds: string[] | null,
): Promise<string[] | null> {
  if (!chosenIds) return null;
  const knownIds = (await getReligions(db)).map((religion) => religion.id);
  const unknownId = chosenIds.find((id) => !knownIds.includes(id));
  if (unknownId) throw new RangeError(`Unknown religion: ${unknownId}`);

  const ordered = knownIds.filter((id) => chosenIds.includes(id));
  if (ordered.length === 0) {
    throw new RangeError('Choose at least one religion');
  }
  return ordered.length === knownIds.length ? null : ordered;
}

const pendingUpdates = new WeakMap<SQLiteDatabase, Promise<void>>();

/** Runs schedule updates one after another, each fully saved or fully undone. */
function updateInTurn(
  db: SQLiteDatabase,
  task: () => Promise<void>,
): Promise<void> {
  const previous = pendingUpdates.get(db) ?? Promise.resolve();
  const current = previous
    .catch(() => undefined) // An earlier failure must not block this update.
    .then(() => db.withTransactionAsync(task));
  pendingUpdates.set(db, current);
  return current;
}
