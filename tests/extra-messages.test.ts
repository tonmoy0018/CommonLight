import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import type { SQLiteDatabase } from 'expo-sqlite';

import { initializeDatabase } from '@/services/database';
import {
  getExtraMessagesForDate,
  getExtraSchedule,
  getExtraTimes,
  MAX_EXTRA_TIMES,
} from '@/services/extra-messages';
import {
  findChanges,
  getDaysAhead,
  MAX_WAITING,
  planNotifications,
} from '@/services/notification-planner';
import { saveNotificationSetting } from '@/services/notification-settings';
import {
  changeSchedulePreferences,
  ensureSchedule,
  getSchedule,
  SCHEDULE_DAYS,
} from '@/services/schedule';
import { addDays, toDateKey } from '@/utils/local-date';
import { slotForTime } from '@/utils/time-of-day';

import { createTestDatabase } from './helpers/test-database.ts';

const NOW = new Date();
const TODAY = toDateKey(NOW);
const LAST = addDays(TODAY, SCHEDULE_DAYS - 1);
const EIGHT = [
  '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30',
];

let db: SQLiteDatabase;

beforeEach(async () => {
  db = createTestDatabase();
  await initializeDatabase(db);
});

const choose = (religionIds: string[] | null, extraTimes: string[]) =>
  changeSchedulePreferences(db, { religionIds, extraTimes }, TODAY);

/** Every planned message, both the two standard ones and the extra ones. */
async function everything() {
  const all = [
    ...(await getSchedule(db, TODAY, LAST)),
    ...(await getExtraSchedule(db, TODAY, LAST)),
  ];
  return Map.groupBy(all, (entry) => entry.date);
}

test('without a choice there are no extra messages', async () => {
  assert.deepEqual(await getExtraTimes(db), []);
  assert.deepEqual(await getExtraSchedule(db, TODAY, LAST), []);
});

test('ten a day fills 30 days, and no day repeats a message', async () => {
  const standard = await getSchedule(db, TODAY);
  await choose(null, EIGHT);
  const days = await everything();
  assert.equal(days.size, SCHEDULE_DAYS);
  for (const [date, entries] of days) {
    assert.equal(entries.length, 10, date);
    assert.equal(new Set(entries.map((e) => e.messageId)).size, 10, date);
    // Nine traditions share ten messages, so each is heard.
    assert.equal(new Set(entries.map((e) => e.religionId)).size, 9, date);
  }
  assert.deepEqual(await getSchedule(db, TODAY), standard);
});

test('a few extra messages come from traditions not yet heard that day', async () => {
  await choose(null, ['12:00', '15:00', '18:00']);
  for (const [date, entries] of await everything()) {
    assert.equal(new Set(entries.map((e) => e.religionId)).size, 5, date);
  }
});

test('extra messages follow the chosen religions from tomorrow', async () => {
  await choose(null, ['12:00', '18:00']);
  const before = await getExtraSchedule(db, TODAY, TODAY);
  await choose(['islam', 'taoism'], ['12:00', '18:00']);
  assert.deepEqual(await getExtraSchedule(db, TODAY, TODAY), before);
  for (const entry of await getExtraSchedule(db, addDays(TODAY, 1), LAST)) {
    assert.ok(['islam', 'taoism'].includes(entry.religionId));
  }
});

test('one religion ten times a day never repeats within the day', async () => {
  await choose(['judaism'], EIGHT);
  for (const [date, entries] of await everything()) {
    if (date === TODAY) continue;
    assert.deepEqual([...new Set(entries.map((e) => e.religionId))], ['judaism']);
    assert.equal(new Set(entries.map((e) => e.messageId)).size, 10, date);
  }
});

test('each extra message suits its time of day', async () => {
  await choose(null, EIGHT);
  for (const { time, message } of await getExtraMessagesForDate(db, TODAY)) {
    assert.equal(message.slot, slotForTime(time));
  }
  assert.equal(slotForTime('03:59'), 'night');
  assert.equal(slotForTime('04:00'), 'morning');
  assert.equal(slotForTime('17:00'), 'night');
});

test('removing a time leaves the other times as they were', async () => {
  await choose(null, ['12:00', '18:00']);
  const today = await getExtraSchedule(db, TODAY, TODAY);
  await choose(null, ['18:00']);
  assert.deepEqual(await getExtraSchedule(db, TODAY, TODAY), [today[1]]);
  await choose(null, []);
  assert.deepEqual(await getExtraSchedule(db, TODAY, LAST), []);
});

test('opening the app again changes nothing, and a new day adds one', async () => {
  await choose(null, EIGHT);
  const before = await getExtraSchedule(db, TODAY, LAST);
  await initializeDatabase(db);
  await ensureSchedule(db, addDays(TODAY, 1));
  assert.deepEqual(await getExtraSchedule(db, TODAY, LAST), before);
  const added = await getExtraSchedule(db, addDays(LAST, 1), addDays(LAST, 9));
  assert.equal(added.length, 8);
});

test('bad extra times are refused and change nothing', async () => {
  await choose(null, ['12:00']);
  for (const times of [['24:00'], ['12:00', '12:00'], [...EIGHT, '21:30']]) {
    await assert.rejects(choose(null, times), RangeError);
  }
  assert.equal(MAX_EXTRA_TIMES, 8);
  assert.deepEqual(await getExtraTimes(db), ['12:00']);
});

test('ten a day stays within what each phone can keep waiting', async () => {
  for (const slot of ['morning', 'night'] as const) {
    await saveNotificationSetting(db, slot, { enabled: true, time: '23:59' });
  }
  await choose(null, EIGHT);
  const android = await planNotifications(db, NOW, 'en');
  const iphone = await planNotifications(db, NOW, 'en', MAX_WAITING.ios);
  assert.equal(android.length, 280);
  assert.equal(iphone.length, 60);
  assert.equal(new Set(android.map((item) => item.id)).size, 280);
  assert.equal(getDaysAhead(2, MAX_WAITING.ios), 28);
  assert.equal(getDaysAhead(0, MAX_WAITING.ios), 28);
});

test('extra messages are booked on their own, and removed again', async () => {
  await choose(null, ['12:00']);
  const planned = await planNotifications(db, NOW, 'en');
  assert.equal(planned.length, 28);
  assert.ok(planned.every((item) => item.fireAt.getHours() === 12));
  await choose(null, []);
  const ids = planned.map((item) => item.id);
  const after = await planNotifications(db, NOW, 'en');
  assert.deepEqual(findChanges(after, ids, NOW).idsToCancel, ids);
});
