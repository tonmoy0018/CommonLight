import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

import type { SQLiteDatabase } from 'expo-sqlite';

import { RELIGIONS, WEEKLY_PLAN } from '@/content';
import { initializeDatabase } from '@/services/database';
import {
  changeSchedulePreferences,
  ensureSchedule,
  getMessagesForDate,
  getSchedule,
  getSchedulePreferences,
  SCHEDULE_DAYS,
} from '@/services/schedule';
import { planWeek } from '@/services/schedule-planner';
import type { ScheduleEntry } from '@/types/schedule';
import { addDays, daysBetween } from '@/utils/local-date';
import { createTestDatabase } from './helpers/test-database.ts';

const START = '2027-01-01';
const LAST = addDays(START, SCHEDULE_DAYS - 1);
const PER_WEEK = {
  hinduism: 3,
  christianity: 2,
  buddhism: 2,
  islam: 2,
  sikhism: 1,
  taoism: 1,
  judaism: 1,
  confucianism: 1,
  philosophy: 1,
};
const ALL_IDS = RELIGIONS.map((religion) => religion.id);

let db: SQLiteDatabase;

beforeEach(async () => {
  db = createTestDatabase();
  await openAppOn(db, START);
});

/** Starts the app the way a phone does, with the clock set to noon that day. */
async function openAppOn(database: SQLiteDatabase, date: string) {
  const [year, month, day] = date.split('-').map(Number);
  mock.timers.enable({
    apis: ['Date'],
    now: new Date(year, month - 1, day, 12),
  });
  try {
    await initializeDatabase(database);
  } finally {
    mock.timers.reset();
  }
}

function countReligions(entries: ScheduleEntry[]) {
  const counts: Record<string, number> = {};
  for (const { religionId } of entries) {
    counts[religionId] = (counts[religionId] ?? 0) + 1;
  }
  return counts;
}

/** Checks that each day has one morning, one night and two religions. */
function assertDaysAreValid(entries: ScheduleEntry[]) {
  for (let index = 0; index < entries.length; index += 2) {
    const [morning, night] = entries.slice(index, index + 2);
    assert.equal(morning.date, night.date);
    assert.deepEqual([morning.slot, night.slot], ['morning', 'night']);
    assert.notEqual(morning.religionId, night.religionId, morning.date);
  }
}

test('first launch plans 30 complete days', async () => {
  const schedule = await getSchedule(db, START);
  assert.equal(schedule.length, 60);
  assert.equal(schedule[0].date, START);
  assert.equal(schedule.at(-1)?.date, LAST);
  assertDaysAreValid(schedule);
});

test('no message is used twice in the 30-day schedule', async () => {
  const schedule = await getSchedule(db, START);
  assert.equal(new Set(schedule.map((e) => e.messageId)).size, 60);
});

test('messages are only used in the slot they were written for', async () => {
  for (const { date } of await getSchedule(db, START)) {
    const daily = await getMessagesForDate(db, date);
    assert.equal(daily.morning?.slot, 'morning');
    assert.equal(daily.night?.slot, 'night');
  }
});

test('a year of daily use keeps the weekly mix and spaces out repeats', async () => {
  for (let day = 1; day < 365; day += 1) {
    await ensureSchedule(db, addDays(START, day));
  }
  const schedule = await getSchedule(db, START);
  assert.equal(schedule.length, (365 + SCHEDULE_DAYS - 1) * 2);
  assertDaysAreValid(schedule);

  for (let index = 0; index + 14 <= schedule.length; index += 2) {
    const sevenDays = schedule.slice(index, index + 14);
    assert.deepEqual(countReligions(sevenDays), PER_WEEK, sevenDays[0].date);
  }

  const lastUse = new Map<string, string>();
  for (const { messageId, date } of schedule) {
    const previous = lastUse.get(messageId);
    if (previous) {
      assert.ok(daysBetween(previous, date) >= 28, `${messageId} on ${date}`);
    }
    lastUse.set(messageId, date);
  }
});

test('mornings and nights are shared fairly', () => {
  for (const id of ALL_IDS) {
    const slots = WEEKLY_PLAN.filter((e) => e.religionId === id);
    const mornings = slots.filter((e) => e.slot === 'morning').length;
    assert.ok(Math.abs(mornings - (slots.length - mornings)) <= 1, id);
  }
});

test('restarting the app on the same day changes nothing', async () => {
  const before = await getSchedule(db, START);
  await openAppOn(db, START);
  await openAppOn(db, START);
  assert.deepEqual(await getSchedule(db, START), before);
});

test('a new day keeps saved days and adds one at the end', async () => {
  const before = await getSchedule(db, START);
  await openAppOn(db, addDays(START, 1));
  const after = await getSchedule(db, START);
  assert.deepEqual(after.slice(0, 60), before);
  assert.equal(after.length, 62);
  assert.equal(after.at(-1)?.date, addDays(LAST, 1));
});

test('the same start date always gives the same schedule', async () => {
  const other = createTestDatabase();
  await openAppOn(other, START);
  assert.deepEqual(await getSchedule(other, START), await getSchedule(db, START));
});

test('coming back after a long break continues the weekly mix', async () => {
  const back = addDays(START, 100);
  await openAppOn(db, back);
  const schedule = await getSchedule(db, back);
  assert.equal(schedule.length, 60);
  assertDaysAreValid(schedule);
  assert.deepEqual(countReligions(schedule.slice(0, 14)), PER_WEEK);
});

test('moving to an earlier date keeps saved days and fills the gap', async () => {
  const before = await getSchedule(db, START);
  const earlier = addDays(START, -1);
  await openAppOn(db, earlier);
  assert.deepEqual(await getSchedule(db, START), before);
  const [morning, night] = await getSchedule(db, earlier, earlier);
  assert.notEqual(morning.religionId, night.religionId);
});

test('updates requested at the same moment do not clash', async () => {
  const later = addDays(START, 5);
  await Promise.all([
    ensureSchedule(db, later),
    ensureSchedule(db, later),
    changeSchedulePreferences(db, { religionIds: ['islam', 'sikhism'] }, later),
    ensureSchedule(db, later),
  ]);
  const schedule = await getSchedule(db, START);
  assert.equal(schedule.length, 70);
  assertDaysAreValid(schedule);
});

test('a missing slot is filled the next time the app opens', async () => {
  const before = await getSchedule(db, START);
  await db.runAsync(
    "DELETE FROM scheduled_messages WHERE date = ? AND slot = 'night'",
    [LAST],
  );
  await openAppOn(db, START);
  assert.deepEqual(await getSchedule(db, START), before);
});

test('changing preferences replaces only future slots that no longer fit', async () => {
  const today = addDays(START, 3);
  await openAppOn(db, today);
  const before = await getSchedule(db, START);
  const chosen = ['hinduism', 'buddhism', 'islam'];

  await changeSchedulePreferences(db, { religionIds: chosen }, today);

  const after = await getSchedule(db, START);
  assert.equal(after.length, before.length);
  assertDaysAreValid(after);
  before.forEach((old, index) => {
    if (old.date <= today || chosen.includes(old.religionId)) {
      assert.deepEqual(after[index], old);
    } else {
      assert.ok(chosen.includes(after[index].religionId), old.date);
    }
  });
});

test('preferences survive a restart, and undoing them restores the plan', async () => {
  const before = await getSchedule(db, START);
  const chosen = ['christianity', 'sikhism'];
  await changeSchedulePreferences(db, { religionIds: chosen }, START);
  const changed = await getSchedule(db, START);
  await openAppOn(db, START);
  assert.deepEqual(await getSchedulePreferences(db), { religionIds: chosen });
  assert.deepEqual(await getSchedule(db, START), changed);

  await changeSchedulePreferences(db, { religionIds: null }, START);
  assert.deepEqual(await getSchedule(db, START), before);
});

test('a single chosen religion fills both slots from tomorrow', async () => {
  const before = await getSchedule(db, START);
  for (const id of ALL_IDS) {
    await changeSchedulePreferences(db, { religionIds: [id, id] }, START);
    assert.deepEqual(await getSchedulePreferences(db), { religionIds: [id] });

    const schedule = await getSchedule(db, START);
    assert.equal(schedule.length, 60);
    assert.deepEqual(schedule.slice(0, 2), before.slice(0, 2));
    assert.deepEqual(countReligions(schedule.slice(2)), { [id]: 58 });
    for (let index = 2; index < schedule.length; index += 2) {
      const daily = await getMessagesForDate(db, schedule[index].date);
      assert.equal(daily.morning?.slot, 'morning');
      assert.equal(daily.night?.slot, 'night');
    }
    for (let index = 4; index < schedule.length; index += 1) {
      assert.notEqual(schedule[index].messageId, schedule[index - 2].messageId);
    }
  }
  // Slots that still fit are kept, so the order may differ from the first plan.
  await changeSchedulePreferences(db, { religionIds: null }, START);
  const restored = await getSchedule(db, START);
  assertDaysAreValid(restored);
  assert.deepEqual(countReligions(restored.slice(0, 14)), PER_WEEK);
  assert.equal(new Set(restored.map((e) => e.messageId)).size, 60);
});

test('choosing every religion is the same as having no preference', async () => {
  const before = await getSchedule(db, START);
  await changeSchedulePreferences(db, { religionIds: ALL_IDS }, START);
  assert.deepEqual(await getSchedulePreferences(db), { religionIds: null });
  assert.deepEqual(await getSchedule(db, START), before);
});

test('invalid preferences are rejected and change nothing', async () => {
  const before = await getSchedule(db, START);
  for (const religionIds of [[], ['x'], ['islam', 'x']]) {
    await assert.rejects(
      changeSchedulePreferences(db, { religionIds }, START),
      RangeError,
    );
  }
  assert.deepEqual(await getSchedule(db, START), before);
});

test('every possible choice of two or more religions gives a fair week', () => {
  for (let choice = 0; choice < 2 ** ALL_IDS.length; choice += 1) {
    const chosen = ALL_IDS.filter((_, index) => choice & (1 << index));
    if (chosen.length < 2 || chosen.length === ALL_IDS.length) continue;

    const week = planWeek(WEEKLY_PLAN, chosen);
    assertDaysAreValid(
      week.map((e) => ({ ...e, date: String(e.dayIndex), messageId: '' })),
    );
    const counts = chosen.map(
      (id) => week.filter((e) => e.religionId === id).length,
    );
    assert.equal(counts.reduce((sum, count) => sum + count), 14);
    // Kept slots can give a religion more, but never beyond its usual share.
    const fairShare = Math.ceil(14 / chosen.length);
    assert.ok(Math.min(...counts) >= 1);
    assert.ok(
      Math.max(...counts) <= Math.max(fairShare, 3),
      `${chosen.join(', ')}: ${counts.join(', ')}`,
    );
  }
});

test('a chosen tradition always appears, even if the plan leaves it out', () => {
  const withoutPhilosophy = WEEKLY_PLAN.map((entry) =>
    entry.religionId === 'philosophy'
      ? { ...entry, religionId: 'sikhism' }
      : entry,
  );
  const week = planWeek(withoutPhilosophy, ALL_IDS);
  assert.deepEqual(
    [...new Set(week.map((entry) => entry.religionId))].sort(),
    [...ALL_IDS].sort(),
  );
});

test('two weeks give every tradition as many mornings as nights', async () => {
  const twoWeeks = (await getSchedule(db, START)).slice(0, 28);
  const mornings = twoWeeks.filter((entry) => entry.slot === 'morning');
  const nights = twoWeeks.filter((entry) => entry.slot === 'night');
  assert.deepEqual(countReligions(mornings), countReligions(nights));
});

test('an update with a new weekly plan applies from tomorrow', async () => {
  const current = await getSchedule(db, START);
  // Recreate a phone whose saved schedule follows an older plan.
  await db.runAsync(
    "UPDATE weekly_plan SET religion_id = 'sikhism' WHERE religion_id = 'judaism'",
  );
  await ensureSchedule(db, START);
  const old = await getSchedule(db, START);
  assert.ok(old.every((entry) => entry.religionId !== 'judaism'));

  await db.runAsync(
    "UPDATE settings SET value = 'old' WHERE key = 'content_version'",
  );
  await openAppOn(db, START);
  const updated = await getSchedule(db, START);
  assert.deepEqual(updated.slice(0, 2), old.slice(0, 2));
  assert.deepEqual(
    updated.map((entry) => entry.religionId),
    current.map((entry) => entry.religionId),
  );
});

test('a withdrawn religion is dropped from saved preferences', async () => {
  for (const [saved, expected] of [
    [['islam', 'withdrawn'], ['islam']],
    [['withdrawn'], null],
  ]) {
    await db.runAsync(
      `INSERT INTO settings VALUES ('schedule_religions', ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [JSON.stringify(saved)],
    );
    await openAppOn(db, START);
    assert.deepEqual(await getSchedulePreferences(db), { religionIds: expected });
  }
});

test('a withdrawn message is replaced without touching other days', async () => {
  const before = await getSchedule(db, START);
  const withdrawn = before[10];
  await db.runAsync('DELETE FROM messages WHERE id = ?', [withdrawn.messageId]);
  await ensureSchedule(db, START);
  const after = await getSchedule(db, START);
  assert.equal(after.length, 60);
  after.forEach((entry, index) => {
    if (index === 10) {
      assert.notEqual(entry.messageId, withdrawn.messageId);
      assert.equal(entry.religionId, withdrawn.religionId);
    } else {
      assert.deepEqual(entry, before[index]);
    }
  });
});

test('a failed update is undone and does not block the next one', async () => {
  const before = await getSchedule(db, START);
  const run = db.runAsync;
  Object.assign(db, {
    runAsync: async (sql: string, values: never[]) => {
      if (sql.startsWith('INSERT INTO scheduled')) throw new Error('disk full');
      return run(sql, values);
    },
  });
  await assert.rejects(
    changeSchedulePreferences(db, { religionIds: ['islam', 'sikhism'] }, START),
    /disk full/,
  );
  Object.assign(db, { runAsync: run });
  assert.deepEqual(await getSchedulePreferences(db), { religionIds: null });
  assert.deepEqual(await getSchedule(db, START), before);

  await ensureSchedule(db, addDays(START, 1));
  assert.equal((await getSchedule(db, START)).length, 62);
});
