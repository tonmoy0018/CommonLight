import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import type { SQLiteDatabase } from 'expo-sqlite';

import { MESSAGES, RELIGIONS } from '@/content';
import { initializeDatabase } from '@/services/database';
import { setFavourite } from '@/services/favourites';
import {
  countMessages,
  getMessageById,
  getMessages,
  getReligions,
  saveMessage,
} from '@/services/messages';
import { ensureSchedule, getSchedule } from '@/services/schedule';
import type { NewMessage } from '@/types/content';
import {
  createSharedTestDatabases,
  createTestDatabase,
} from './helpers/test-database.ts';

let db: SQLiteDatabase;

beforeEach(async () => {
  db = createTestDatabase();
  await initializeDatabase(db);
});

const EXTRA: NewMessage = {
  ...MESSAGES[0],
  id: 'extra-message',
  textKind: 'paraphrase',
  translationId: null,
  position: 999,
};

test('first launch loads every message exactly as written', async () => {
  assert.equal(await countMessages(db), MESSAGES.length);
  assert.deepEqual(
    (await getReligions(db)).map((religion) => ({ ...religion })),
    RELIGIONS,
  );

  for (const expected of MESSAGES) {
    const saved = await getMessageById(db, expected.id);
    assert.ok(saved);
    for (const key of Object.keys(expected) as (keyof NewMessage)[]) {
      assert.equal(saved[key], expected[key], `${expected.id}: ${key}`);
    }
    assert.ok(saved.translationTitle);
    assert.equal(saved.isFavourite, false);
  }
});

test('opening the app again changes nothing', async () => {
  await setFavourite(db, MESSAGES[0].id, true);
  await initializeDatabase(db);
  assert.equal(await countMessages(db), MESSAGES.length);
  assert.equal((await getMessages(db, { favouritesOnly: true })).length, 1);
});

test('upgrading from the previous app version keeps saved settings', async () => {
  const old = createTestDatabase();
  await old.execAsync(`
    CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
    INSERT INTO settings VALUES ('appearance', 'dark');
    PRAGMA user_version = 1;`);
  await initializeDatabase(old);
  assert.equal(await countMessages(old), MESSAGES.length);
  const row = await old.getFirstAsync<{ value: string }>(
    "SELECT value FROM settings WHERE key = 'appearance'",
  );
  assert.equal(row?.value, 'dark');
});

test('a content update keeps favourites and removes withdrawn messages', async () => {
  await saveMessage(db, EXTRA);
  await setFavourite(db, EXTRA.id, true);
  await setFavourite(db, MESSAGES[0].id, true);
  await db.runAsync(
    "UPDATE settings SET value = 'old' WHERE key = 'content_version'",
  );

  await initializeDatabase(db);

  const favourites = await getMessages(db, { favouritesOnly: true });
  assert.deepEqual(favourites.map((m) => m.id), [MESSAGES[0].id]);
  assert.equal(await getMessageById(db, EXTRA.id), null);
});

test('messages can be added and then updated', async () => {
  await saveMessage(db, EXTRA);
  assert.equal((await getMessageById(db, EXTRA.id))?.translatorName, null);
  await saveMessage(db, { ...EXTRA, concept: 'Changed' });
  assert.equal((await getMessageById(db, EXTRA.id))?.concept, 'Changed');
  assert.equal(await countMessages(db), MESSAGES.length + 1);
});

test('invalid messages are rejected', async () => {
  await assert.rejects(saveMessage(db, { ...EXTRA, religionId: 'unknown' }));
  await assert.rejects(saveMessage(db, { ...EXTRA, textKind: 'direct_quote' }));
  await assert.rejects(
    saveMessage(db, { ...EXTRA, slot: 'noon' as NewMessage['slot'] }),
  );
  assert.equal(await countMessages(db), MESSAGES.length);
});

test('messages can be filtered by religion and slot', async () => {
  const islam = await getMessages(db, { religionIds: ['islam'] });
  assert.ok(islam.length > 0);
  assert.ok(islam.every((m) => m.religionId === 'islam'));

  const both = await getMessages(db, {
    religionIds: ['islam', 'sikhism'],
    slot: 'night',
  });
  assert.deepEqual(
    [...new Set(both.map((m) => m.religionId))].sort(),
    ['islam', 'sikhism'],
  );
  assert.ok(both.every((m) => m.slot === 'night'));
  assert.equal((await getMessages(db)).length, MESSAGES.length);
  assert.equal((await getMessages(db, { religionIds: [] })).length, 0);
});

test('favourites can be added and removed', async () => {
  const { id } = MESSAGES[5];
  await setFavourite(db, id, true);
  await setFavourite(db, id, true);
  assert.equal((await getMessageById(db, id))?.isFavourite, true);
  assert.equal((await getMessages(db, { favouritesOnly: true })).length, 1);
  await setFavourite(db, id, false);
  assert.equal((await getMessageById(db, id))?.isFavourite, false);
  await assert.rejects(setFavourite(db, 'unknown', true));
});

test('a failed load leaves no half-finished content', async () => {
  const broken = createTestDatabase();
  const run = broken.runAsync.bind(broken) as (
    sql: string,
    values?: unknown[],
  ) => Promise<unknown>;
  Object.assign(broken, {
    runAsync: async (sql: string, values?: unknown[]) => {
      if (sql.includes('INSERT INTO weekly_plan')) throw new Error('disk full');
      return run(sql, values);
    },
  });
  await assert.rejects(initializeDatabase(broken), /disk full/);
  assert.equal(await countMessages(broken), 0);
});

test('a screen that restarts while the app is starting does not clash', async () => {
  const [oldScreen, newScreen] = createSharedTestDatabases();
  await Promise.all([
    initializeDatabase(oldScreen),
    initializeDatabase(newScreen),
  ]);
  assert.equal(await countMessages(newScreen), MESSAGES.length);
});

test('a screen that restarts during an update does not clash', async () => {
  const [oldScreen, newScreen] = createSharedTestDatabases();
  await initializeDatabase(oldScreen);
  await oldScreen.runAsync('DELETE FROM scheduled_messages');
  await Promise.all([
    ensureSchedule(oldScreen, '2027-01-01'),
    initializeDatabase(newScreen),
    ensureSchedule(oldScreen, '2027-01-02'),
  ]);
  assert.equal((await getSchedule(newScreen, '2027-01-01', '2027-01-31')).length, 62);
});
