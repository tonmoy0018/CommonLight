import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { addDays, daysBetween, toDateKey } from '@/utils/local-date';

const originalTimeZone = process.env.TZ;

afterEach(() => {
  if (originalTimeZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalTimeZone;
});

test('the same moment gives each time zone its own calendar day', () => {
  const moment = new Date('2027-01-01T11:30:00Z');
  const expected = {
    'Pacific/Kiritimati': '2027-01-02',
    'Asia/Dhaka': '2027-01-01',
    'America/New_York': '2027-01-01',
    'Pacific/Pago_Pago': '2027-01-01',
  };
  for (const [timeZone, date] of Object.entries(expected)) {
    process.env.TZ = timeZone;
    assert.equal(toDateKey(moment), date, timeZone);
  }
});

test('the day changes exactly at local midnight', () => {
  process.env.TZ = 'Asia/Dhaka';
  assert.equal(toDateKey(new Date(2027, 0, 1, 23, 59, 59, 999)), '2027-01-01');
  assert.equal(toDateKey(new Date(2027, 0, 2, 0, 0, 0, 0)), '2027-01-02');
});

test('days stay correct when clocks change', () => {
  for (const [timeZone, year, month, day] of [
    ['America/New_York', 2027, 2, 14],
    ['America/New_York', 2027, 10, 7],
    ['Europe/London', 2027, 2, 28],
    ['America/Santiago', 2027, 8, 5],
  ] as const) {
    process.env.TZ = timeZone;
    const before = toDateKey(new Date(year, month, day - 1, 12));
    const changed = toDateKey(new Date(year, month, day, 12));
    const after = toDateKey(new Date(year, month, day + 1, 12));
    assert.equal(addDays(before, 1), changed, timeZone);
    assert.equal(addDays(changed, 1), after, timeZone);
    assert.equal(daysBetween(before, after), 2, timeZone);
  }
});

test('months, leap years and new year are handled', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(daysBetween('2027-01-01', '2028-01-01'), 365);
  assert.equal(daysBetween('2027-01-02', '2027-01-01'), -1);
});

test('invalid dates are rejected', () => {
  assert.throws(() => addDays('tomorrow', 1), RangeError);
});
