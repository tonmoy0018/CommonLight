import type { SQLiteDatabase } from 'expo-sqlite';

import { pickMessage } from '@/services/message-picker';
import { getMessageById } from '@/services/messages';
import { readSetting, writeSetting } from '@/services/settings';
import type { WeeklyPlanEntry } from '@/types/content';
import type { TimeOfDay } from '@/types/notifications';
import type { DateKey, ExtraEntry, ExtraMessage } from '@/types/schedule';
import { addDays } from '@/utils/local-date';
import { checkTime, slotForTime } from '@/utils/time-of-day';

/** Ten messages a day at most: morning, night and these. */
export const MAX_EXTRA_TIMES = 8;

const EXTRA_TIMES_KEY = 'extra_times';

/** The times of the messages beyond morning and night, earliest first. */
export async function getExtraTimes(db: SQLiteDatabase): Promise<TimeOfDay[]> {
  const saved = await readSetting(db, EXTRA_TIMES_KEY);
  return saved ? (JSON.parse(saved) as TimeOfDay[]) : [];
}

/** Checks the times and puts them in order. */
export function checkExtraTimes(times: TimeOfDay[]): TimeOfDay[] {
  times.forEach(checkTime);
  if (new Set(times).size !== times.length) {
    throw new RangeError('Each extra message needs its own time');
  }
  if (times.length > MAX_EXTRA_TIMES) {
    throw new RangeError(`At most ${MAX_EXTRA_TIMES} extra messages a day`);
  }
  return [...times].sort();
}

/** Call inside a transaction, and then fill the extra messages again. */
export async function saveExtraTimes(
  db: SQLiteDatabase,
  times: TimeOfDay[],
): Promise<void> {
  await writeSetting(db, EXTRA_TIMES_KEY, JSON.stringify(times));
}

/** Lists the planned extra messages in order, from one date up to another. */
export async function getExtraSchedule(
  db: SQLiteDatabase,
  from: DateKey,
  to: DateKey,
): Promise<ExtraEntry[]> {
  return db.getAllAsync<ExtraEntry>(
    `SELECT
       e.date, e.time, e.message_id AS messageId, m.religion_id AS religionId
     FROM extra_messages e
     JOIN messages m ON m.id = e.message_id
     WHERE e.date BETWEEN ? AND ?
     ORDER BY e.date, e.time`,
    [from, to],
  );
}

export async function getExtraMessagesForDate(
  db: SQLiteDatabase,
  date: DateKey,
): Promise<ExtraMessage[]> {
  const messages: ExtraMessage[] = [];
  for (const { time, messageId } of await getExtraSchedule(db, date, date)) {
    const message = await getMessageById(db, messageId);
    if (message) messages.push({ time, message });
  }
  return messages;
}

/** Clears extra messages after today, so that they follow a new choice. */
export async function clearLaterExtras(
  db: SQLiteDatabase,
  today: DateKey,
): Promise<void> {
  await db.runAsync('DELETE FROM extra_messages WHERE date > ?', [today]);
}

/**
 * Plans the extra messages from today. It walks through the week's traditions in
 * order, and prefers one that has been heard least on that day. Call it after
 * the morning and night messages are planned, inside the same transaction.
 */
export async function fillExtras(
  db: SQLiteDatabase,
  today: DateKey,
  days: number,
  week: WeeklyPlanEntry[],
): Promise<void> {
  const times = await getExtraTimes(db);
  await db.runAsync(
    `DELETE FROM extra_messages
     WHERE date >= ? AND time NOT IN (SELECT value FROM json_each(?))`,
    [today, JSON.stringify(times)],
  );
  if (times.length === 0) return;

  const lastDate = addDays(today, days - 1);
  const planned = await db.getAllAsync<{
    date: DateKey;
    time: TimeOfDay | null;
    religionId: string;
  }>(
    `SELECT s.date, s.time, m.religion_id AS religionId
     FROM (
       SELECT date, NULL AS time, message_id FROM scheduled_messages
       UNION ALL
       SELECT date, time, message_id FROM extra_messages
     ) s
     JOIN messages m ON m.id = s.message_id
     WHERE s.date BETWEEN ? AND ?`,
    [today, lastDate],
  );
  const byDate = Map.groupBy(planned, (entry) => entry.date);

  let next = 0;
  for (let offset = 0; offset < days; offset += 1) {
    const date = addDays(today, offset);
    const onDay = byDate.get(date) ?? [];
    const heard = onDay.map((entry) => entry.religionId);
    const countHeard = (id: string) => heard.filter((h) => h === id).length;

    for (const time of times) {
      if (onDay.some((entry) => entry.time === time)) continue;
      const start = next;
      const [choice] = week
        .map(({ religionId }, index) => ({
          religionId,
          index,
          heard: countHeard(religionId),
          wait: (index - start + week.length) % week.length,
        }))
        .sort((a, b) => a.heard - b.heard || a.wait - b.wait);
      next = (choice.index + 1) % week.length;
      heard.push(choice.religionId);

      await db.runAsync(
        'INSERT INTO extra_messages (date, time, message_id) VALUES (?, ?, ?)',
        [
          date,
          time,
          await pickMessage(db, choice.religionId, slotForTime(time), date),
        ],
      );
    }
  }
}
