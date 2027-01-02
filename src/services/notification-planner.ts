import type { SQLiteDatabase } from 'expo-sqlite';

import { CONTENT_VERSION } from '@/content';
import { getText } from '@/i18n';
import { getMessages } from '@/services/messages';
import { getNotificationSettings } from '@/services/notification-settings';
import { ensureSchedule, getSchedule } from '@/services/schedule';
import type { Language } from '@/types/language';
import type { DateKey } from '@/types/schedule';
import type { TimeOfDay } from '@/types/notifications';
import { addDays, toDateKey } from '@/utils/local-date';
import { getEasyText } from '@/utils/message-text';

/**
 * How many days, including today, are booked with the phone. An iPhone keeps
 * only 64 waiting notifications per app, and two a day for 28 days is 56.
 */
export const NOTIFICATION_DAYS = 28;

/** Raise this after changing what a notification shows, so that it is rebooked. */
const LAYOUT_VERSION = 3;

export type PlannedNotification = {
  /** Describes everything that matters, so any change gives a different ID. */
  id: string;
  messageId: string;
  title: string;
  body: string;
  fireAt: Date;
};

/** Lists the notifications that the current settings and schedule call for. */
export async function planNotifications(
  db: SQLiteDatabase,
  now: Date,
  language: Language,
): Promise<PlannedNotification[]> {
  const settings = await getNotificationSettings(db);
  if (!settings.morning.enabled && !settings.night.enabled) return [];

  const today = toDateKey(now);
  await ensureSchedule(db, today);
  const schedule = await getSchedule(
    db,
    today,
    addDays(today, NOTIFICATION_DAYS - 1),
  );
  const text = getText(language);
  const messages = new Map((await getMessages(db)).map((m) => [m.id, m]));

  return schedule.flatMap(({ date, slot, messageId }) => {
    const { enabled, time } = settings[slot];
    const message = messages.get(messageId);
    if (!enabled || !message) return [];

    const fireAt = toMoment(date, time);
    const religionName =
      text.religions[message.religionId] ?? message.religionName;
    const { words, source } = getEasyText(message, text);
    return {
      id: [
        slot,
        fireAt.getTime(),
        messageId,
        `v${CONTENT_VERSION}.${LAYOUT_VERSION}`,
        language,
      ].join('|'),
      messageId,
      title: religionName,
      // The source comes last because a phone with little room cuts the end.
      body: `${words}\n${source}`,
      fireAt,
    };
  });
}

/**
 * Compares the plan with what the phone already has booked. A planned one whose
 * time has just passed is left alone, because Android may deliver it a little
 * late. It is never booked again.
 */
export function findChanges(
  planned: PlannedNotification[],
  bookedIds: string[],
  now: Date,
) {
  const plannedIds = new Set(planned.map((item) => item.id));
  const booked = new Set(bookedIds);

  return {
    idsToCancel: bookedIds.filter((id) => !plannedIds.has(id)),
    toBook: planned.filter((item) => !booked.has(item.id) && item.fireAt > now),
  };
}

/** Uses the phone's own clock, so 8:00 stays 8:00 when summer time begins. */
function toMoment(date: DateKey, time: TimeOfDay): Date {
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}
