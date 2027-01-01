import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MESSAGES, RELIGIONS, TRANSLATIONS, WEEKLY_PLAN } from '@/content';

const EXPECTED_PER_WEEK: Record<string, number> = {
  hinduism: 4,
  christianity: 3,
  buddhism: 3,
  islam: 2,
  sikhism: 2,
};

test('the collection has 60 messages with unique IDs and texts', () => {
  assert.equal(MESSAGES.length, 60);
  assert.equal(new Set(MESSAGES.map((m) => m.id)).size, 60);
  assert.equal(new Set(MESSAGES.map((m) => m.fullText)).size, 60);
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
  }
});

test('the weekly plan follows the agreed mix, with two religions each day', () => {
  assert.equal(WEEKLY_PLAN.length, 14);
  const perWeek = Object.fromEntries(
    RELIGIONS.map(({ id }) => [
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
