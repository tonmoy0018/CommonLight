import type { Slot } from '@/types/content';
import type { TimeOfDay } from '@/types/notifications';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function checkTime(time: TimeOfDay): void {
  if (!TIME_PATTERN.test(time)) throw new RangeError(`Invalid time: ${time}`);
}

/** Morning messages suit the working day, and night messages the quiet hours. */
export function slotForTime(time: TimeOfDay): Slot {
  return time >= '04:00' && time < '17:00' ? 'morning' : 'night';
}

export function toDate(time: TimeOfDay): Date {
  const [hours, minutes] = time.split(':').map(Number);
  // Any date works, but clocks never change on this one.
  return new Date(2026, 0, 1, hours, minutes);
}

export function toTimeOfDay(date: Date): TimeOfDay {
  return [date.getHours(), date.getMinutes()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}

export function formatTime(
  time: TimeOfDay,
  locale: string,
  uses24HourClock: boolean,
): string {
  return toDate(time).toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: !uses24HourClock,
  });
}
