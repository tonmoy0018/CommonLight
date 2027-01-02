import assert from 'node:assert/strict';
import { test } from 'node:test';

import { RELIGIONS } from '@/content';
import { getText, pickLanguage } from '@/i18n';
import { initializeDatabase } from '@/services/database';
import { findChanges, planNotifications } from '@/services/notification-planner';
import { saveNotificationSetting } from '@/services/notification-settings';
import {
  getLanguagePreference,
  saveLanguagePreference,
} from '@/services/settings';
import { createTestDatabase } from './helpers/test-database.ts';

const NOW = new Date(2027, 2, 10, 12, 0);

/** Lists every piece of text with its place, such as "today.tab". */
function listTexts(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[path, value('{x}')]];
  return Object.entries(value as object).flatMap(([key, item]) =>
    listTexts(item, path ? `${path}.${key}` : key),
  );
}

test('both languages contain the same pieces of text', () => {
  const english = listTexts(getText('en')).map(([path]) => path);
  const bengali = listTexts(getText('bn')).map(([path]) => path);
  assert.deepEqual(bengali, english);
  for (const [path, text] of listTexts(getText('en'))) {
    if (path !== 'message.languageNote') assert.ok(text.trim(), path);
  }
});

test('no English is left in the Bengali interface', () => {
  for (const [path, text] of listTexts(getText('bn'))) {
    assert.match(text, /[\u0980-\u09FF]/, path);
    const rest = text.replaceAll('CommonLight', '').replaceAll('{x}', '');
    assert.doesNotMatch(rest, /[A-Za-z]/, path);
  }
});

test('every religion has a name in both languages', () => {
  for (const { id, name } of RELIGIONS) {
    assert.equal(getText('en').religions[id], name);
    assert.ok(getText('bn').religions[id], id);
  }
});

test('the phone’s first supported language is used unless one is chosen', () => {
  assert.equal(pickLanguage('system', ['bn', 'en']), 'bn');
  assert.equal(pickLanguage('system', ['fr', 'bn', 'en']), 'bn');
  assert.equal(pickLanguage('system', ['fr']), 'en');
  assert.equal(pickLanguage('system', [null]), 'en');
  assert.equal(pickLanguage('system', []), 'en');
  assert.equal(pickLanguage('en', ['bn']), 'en');
  assert.equal(pickLanguage('bn', ['en']), 'bn');
});

test('the language choice is saved, and a damaged one is ignored', async () => {
  const db = createTestDatabase();
  await initializeDatabase(db);
  assert.equal(getLanguagePreference(db), 'system');
  await saveLanguagePreference(db, 'bn');
  await initializeDatabase(db);
  assert.equal(getLanguagePreference(db), 'bn');
  await db.runAsync("UPDATE settings SET value = 'xx' WHERE key = 'language'");
  assert.equal(getLanguagePreference(db), 'system');
});

test('a new language rebooks the same messages and keeps the quoted words', async () => {
  const db = createTestDatabase();
  await initializeDatabase(db);
  await saveNotificationSetting(db, 'night', { enabled: true, time: '21:00' });
  const english = await planNotifications(db, NOW, 'en');
  const bengali = await planNotifications(db, NOW, 'bn');

  const { idsToCancel, toBook } = findChanges(
    bengali,
    english.map((item) => item.id),
    NOW,
  );
  assert.equal(idsToCancel.length, english.length);
  assert.equal(toBook.length, english.length);
  bengali.forEach((item, index) => {
    assert.equal(item.messageId, english[index].messageId);
    assert.equal(item.body.split('\n')[0], english[index].body.split('\n')[0]);
    assert.match(item.title, /^[\u0980-\u09FF]+$/);
  });
});
