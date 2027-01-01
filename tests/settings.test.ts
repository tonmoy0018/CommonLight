import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import type { SQLiteDatabase } from 'expo-sqlite';

import { MESSAGES, RELIGIONS, TRANSLATIONS } from '@/content';
import { initializeDatabase } from '@/services/database';
import { setFavourite } from '@/services/favourites';
import { getMessages } from '@/services/messages';
import { findChanges, planNotifications } from '@/services/notification-planner';
import { saveNotificationSetting } from '@/services/notification-settings';
import { changeSchedulePreferences, getSchedule } from '@/services/schedule';
import { getSources } from '@/services/sources';
import { toDateKey } from '@/utils/local-date';
import { createTestDatabase } from './helpers/test-database.ts';

let db: SQLiteDatabase;

beforeEach(async () => {
  db = createTestDatabase();
  await initializeDatabase(db);
});

test('favourites start with the one added last', async () => {
  const ids = [MESSAGES[5].id, MESSAGES[200].id, MESSAGES[1].id];
  for (const id of ids) await setFavourite(db, id, true);
  const list = async () =>
    (await getMessages(db, { favouritesOnly: true })).map((m) => m.id);
  assert.deepEqual(await list(), ids.toReversed());

  await setFavourite(db, ids[1], false);
  assert.deepEqual(await list(), [ids[2], ids[0]]);
});

test('the sources list every quoted book once under each religion', async () => {
  const groups = await getSources(db);
  assert.deepEqual(
    groups.map((group) => group.religionId),
    RELIGIONS.map((religion) => religion.id),
  );
  for (const { religionId, books } of groups) {
    const used = new Set(
      MESSAGES.filter((m) => m.religionId === religionId).map(
        (m) => m.translationId,
      ),
    );
    assert.deepEqual(new Set(books.map((book) => book.id)), used);
    assert.equal(books.length, used.size);
    for (const book of books) {
      const original = TRANSLATIONS.find((t) => t.id === book.id);
      assert.equal(book.translator, original?.translator);
      assert.equal(book.title, original?.title);
    }
  }
});

test('choosing religions changes the booked notifications from tomorrow', async () => {
  const now = new Date();
  const today = toDateKey(now);
  for (const slot of ['morning', 'night'] as const) {
    await saveNotificationSetting(db, slot, { enabled: true, time: '23:59' });
  }
  const before = await planNotifications(db, now, 'en');

  const chosen = ['hinduism', 'islam', 'taoism'];
  await changeSchedulePreferences(db, { religionIds: chosen }, today);

  const after = await planNotifications(db, now, 'en');
  const { idsToCancel, toBook } = findChanges(
    after,
    before.map((item) => item.id),
    now,
  );
  assert.ok(toBook.length > 0);
  assert.equal(toBook.length, idsToCancel.length);
  assert.ok(toBook.every((item) => toDateKey(item.fireAt) > today));
  assert.deepEqual(
    after.filter((item) => toDateKey(item.fireAt) === today),
    before.filter((item) => toDateKey(item.fireAt) === today),
  );

  const upcoming = (await getSchedule(db, today)).filter((e) => e.date > today);
  const pairs = Map.groupBy(upcoming, (entry) => entry.date);
  for (const [date, entries] of pairs) {
    const ids = entries.map((entry) => entry.religionId);
    assert.ok(ids.every((id) => chosen.includes(id)), date);
    assert.equal(new Set(ids).size, 2, date);
  }
});
