import assert from 'node:assert/strict';
import test from 'node:test';

import { initializeDatabase } from '@/services/database';
import { getMessageById } from '@/services/messages';
import {
  findChanges,
  NOTIFICATION_DAYS,
  planNotifications,
} from '@/services/notification-planner';
import {
  getNotificationSettings,
  saveNotificationSetting,
} from '@/services/notification-settings';
import { getMessagesForDate } from '@/services/schedule';
import { toDateKey } from '@/utils/local-date';

import { createTestDatabase } from './helpers/test-database.ts';

const NOW = new Date(2027, 2, 10, 12, 0);

async function prepare(morning: boolean, night: boolean) {
  const db = createTestDatabase();
  await initializeDatabase(db);
  await saveNotificationSetting(db, 'morning', { enabled: morning, time: '07:30' });
  await saveNotificationSetting(db, 'night', { enabled: night, time: '22:15' });
  return db;
}

test('nothing is switched on until someone chooses it', async () => {
  const db = createTestDatabase();
  await initializeDatabase(db);
  const settings = await getNotificationSettings(db);
  assert.equal(settings.morning.enabled, false);
  assert.equal(settings.night.enabled, false);
  assert.deepEqual(await planNotifications(db, NOW, 'en'), []);
});

test('each slot is saved on its own, and bad times are refused', async () => {
  const db = await prepare(true, false);
  assert.deepEqual(await getNotificationSettings(db), {
    morning: { enabled: true, time: '07:30' },
    night: { enabled: false, time: '22:15' },
  });
  for (const time of ['24:00', '7:30', '12:60', '']) {
    await assert.rejects(
      saveNotificationSetting(db, 'night', { enabled: true, time }),
      RangeError,
    );
  }
});

test('two a day stays below the 64 that an iPhone keeps', async () => {
  const planned = await planNotifications(await prepare(true, true), NOW, 'en');
  assert.equal(planned.length, NOTIFICATION_DAYS * 2);
  assert.ok(planned.length < 64);
  assert.equal(new Set(planned.map((item) => item.id)).size, planned.length);
});

test('each notification carries the scheduled message at the chosen time', async () => {
  const db = await prepare(true, true);
  for (const item of await planNotifications(db, NOW, 'en')) {
    const isMorning = item.fireAt.getHours() === 7;
    assert.equal(item.fireAt.getMinutes(), isMorning ? 30 : 15);
    const daily = await getMessagesForDate(db, toDateKey(item.fireAt));
    assert.equal(item.messageId, daily[isMorning ? 'morning' : 'night']?.id);

    const message = await getMessageById(db, item.messageId);
    assert.ok(message);
    assert.equal(item.title, message.religionName);
    assert.equal(
      item.body,
      message.simpleText
        ? `${message.simpleText}\nIn simple English · ${message.sourceReference}`
        : `${message.fullText}\n${message.sourceReference}`,
    );
  }
});

test('a slot that is off is never planned', async () => {
  const planned = await planNotifications(await prepare(false, true), NOW, 'en');
  assert.equal(planned.length, NOTIFICATION_DAYS);
  assert.ok(planned.every((item) => item.fireAt.getHours() === 22));
});

test('the first booking skips times that have passed', async () => {
  const planned = await planNotifications(await prepare(true, true), NOW, 'en');
  const { toBook, idsToCancel } = findChanges(planned, [], NOW);
  assert.equal(toBook.length, NOTIFICATION_DAYS * 2 - 1);
  assert.ok(toBook.every((item) => item.fireAt > NOW));
  assert.deepEqual(idsToCancel, []);
});

test('opening the app again changes nothing, and the next day adds one day', async () => {
  const db = await prepare(true, true);
  const booked = (await planNotifications(db, NOW, 'en')).map((item) => item.id);
  assert.deepEqual(findChanges(await planNotifications(db, NOW, 'en'), booked, NOW), {
    idsToCancel: [],
    toBook: [],
  });

  const tomorrow = new Date(2027, 2, 11, 12, 0);
  const waiting = booked.slice(2); // Yesterday's two have been delivered.
  const next = findChanges(
    await planNotifications(db, tomorrow, 'en'),
    waiting,
    tomorrow,
  );
  assert.deepEqual(next.idsToCancel, []);
  assert.equal(next.toBook.length, 2);
});

test('a notification that is running late is not cancelled or repeated', async () => {
  const db = await prepare(true, false);
  const booked = (await planNotifications(db, NOW, 'en')).map((item) => item.id);
  const justAfter = new Date(2027, 2, 10, 7, 31);
  const changes = findChanges(
    await planNotifications(db, justAfter, 'en'),
    booked,
    justAfter,
  );
  assert.deepEqual(changes, { idsToCancel: [], toBook: [] });
});

test('changing one time replaces only that slot', async () => {
  const db = await prepare(true, true);
  const before = await planNotifications(db, NOW, 'en');
  await saveNotificationSetting(db, 'night', { enabled: true, time: '20:00' });
  const { idsToCancel, toBook } = findChanges(
    await planNotifications(db, NOW, 'en'),
    before.map((item) => item.id),
    NOW,
  );
  assert.equal(idsToCancel.length, NOTIFICATION_DAYS);
  assert.equal(toBook.length, NOTIFICATION_DAYS);
  assert.ok(idsToCancel.every((id) => id.startsWith('night|')));
  assert.ok(toBook.every((item) => item.fireAt.getHours() === 20));
});

test('switching everything off cancels every booking', async () => {
  const db = await prepare(true, true);
  const booked = (await planNotifications(db, NOW, 'en')).map((item) => item.id);
  await saveNotificationSetting(db, 'morning', { enabled: false, time: '07:30' });
  await saveNotificationSetting(db, 'night', { enabled: false, time: '22:15' });
  const changes = findChanges(await planNotifications(db, NOW, 'en'), booked, NOW);
  assert.deepEqual(changes, { idsToCancel: booked, toBook: [] });
});
