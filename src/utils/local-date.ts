import type { DateKey } from '@/types/schedule';

const MS_PER_DAY = 86_400_000;

/** Returns the calendar day on the phone at the given moment. */
export function toDateKey(moment: Date): DateKey {
  return formatDate(
    moment.getFullYear(),
    moment.getMonth() + 1,
    moment.getDate(),
  );
}

/** Moves forward or back by whole calendar days. */
export function addDays(date: DateKey, days: number): DateKey {
  const moved = new Date(toUtcTime(date) + days * MS_PER_DAY);
  return formatDate(
    moved.getUTCFullYear(),
    moved.getUTCMonth() + 1,
    moved.getUTCDate(),
  );
}

/** Counts calendar days from one date to another. Negative if it is earlier. */
export function daysBetween(from: DateKey, to: DateKey): number {
  return (toUtcTime(to) - toUtcTime(from)) / MS_PER_DAY;
}

/**
 * Counts in UTC, where every day has exactly 24 hours. Local days can have 23 or
 * 25 hours when clocks change, which would make the arithmetic wrong.
 */
function toUtcTime(date: DateKey): number {
  const [year, month, day] = date.split('-').map(Number);
  const time = Date.UTC(year, month - 1, day);
  if (Number.isNaN(time)) throw new RangeError(`Invalid date: ${date}`);
  return time;
}

function formatDate(year: number, month: number, day: number): DateKey {
  return [
    String(year).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-');
}
