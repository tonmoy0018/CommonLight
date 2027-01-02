import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MESSAGES, RELIGIONS, TRANSLATIONS, WEEKLY_PLAN } from '@/content';
import { SIMPLE_ENGLISH } from '@/content/simple-english';

const EXPECTED_PER_WEEK: Record<string, number> = {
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

test('every message has its own ID and text', () => {
  assert.ok(MESSAGES.length >= 360);
  assert.equal(new Set(MESSAGES.map((m) => m.id)).size, MESSAGES.length);
  assert.equal(new Set(MESSAGES.map((m) => m.fullText)).size, MESSAGES.length);
});

test('every tradition has enough messages to be chosen on its own', () => {
  for (const { id } of RELIGIONS) {
    for (const slot of ['morning', 'night']) {
      const count = MESSAGES.filter(
        (m) => m.religionId === id && m.slot === slot,
      ).length;
      assert.ok(count >= 20, `${id} has only ${count} ${slot} messages`);
    }
  }
});

test('every message is complete and links to a known religion and translation', () => {
  const religionIds = new Set(RELIGIONS.map((r) => r.id));
  const translationIds = new Set(TRANSLATIONS.map((t) => t.id));

  for (const message of MESSAGES) {
    for (const field of [
      'concept',
      'shortMessage',
      'fullText',
      'sourceReference',
      'explanation',
    ] as const) {
      assert.ok(message[field].trim(), `${message.id} has no ${field}`);
    }
    assert.ok(religionIds.has(message.religionId), message.id);
    if (message.textKind === 'direct_quote') {
      assert.ok(
        message.translationId && translationIds.has(message.translationId),
        `${message.id} is a quotation without a known translation`,
      );
    }
    if (message.verificationStatus === 'needs_review') {
      assert.ok(message.verificationNote, `${message.id} needs a review note`);
    }
  }
});

test('short messages fit comfortably in a notification', () => {
  for (const message of MESSAGES) {
    assert.ok(message.shortMessage.length <= 100, message.id);
    // Cards and notifications show the whole text.
    assert.ok(message.fullText.length <= 300, message.id);
  }
});

test('verses in old-fashioned English also have a simple version', () => {
  const ids = new Set(MESSAGES.map((message) => message.id));
  for (const id of Object.keys(SIMPLE_ENGLISH)) assert.ok(ids.has(id), id);

  const oldWords =
    /\b(thy|thou|thee|thine|thyself|ye|hath|hast|doth|art|shalt|wilt|unto|whoso|whosoever|whatsoever|verily|lo|nigh|[a-z]+[^aeiou\W]eth|goeth|doeth|seeth)\b/i;
  const modernWords = /\b(teeth)\b/gi;
  for (const { id, fullText, simpleText } of MESSAGES) {
    const isHard = oldWords.test(fullText.replace(modernWords, ''));
    assert.ok(!isHard || simpleText, `${id} needs simple English`);
    assert.ok(!oldWords.test(simpleText ?? ''), `${id} is still hard to read`);
    assert.ok((simpleText ?? '').length <= 300, id);
  }
});

test('the weekly plan follows the agreed mix, with two religions each day', () => {
  assert.equal(WEEKLY_PLAN.length, 14);
  const perWeek = Object.fromEntries(
    WEEKLY_PLAN.map(({ religionId: id }) => [
      id,
      WEEKLY_PLAN.filter((entry) => entry.religionId === id).length,
    ]),
  );
  assert.deepEqual(perWeek, EXPECTED_PER_WEEK);

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const day = WEEKLY_PLAN.filter((entry) => entry.dayIndex === dayIndex);
    assert.deepEqual(day.map((entry) => entry.slot), ['morning', 'night']);
    assert.notEqual(day[0].religionId, day[1].religionId);
  }
});
