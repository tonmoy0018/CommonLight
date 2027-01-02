import type { SQLiteDatabase } from 'expo-sqlite';

import { CONTENT_VERSION } from '@/content';
import { getText } from '@/i18n';
import { getExtraSchedule, getExtraTimes } from '@/services/extra-messages';
import { getMessages } from '@/services/messages';
import { getNotificationSettings } from '@/services/notification-settings';
import { ensureSchedule, getSchedule } from '@/services/schedule';
import type { Language } from '@/types/language';
import type { DateKey } from '@/types/schedule';
import type { TimeOfDay } from '@/types/notifications';
import { addDays, toDateKey } from '@/utils/local-date';
import { getEasyText } from '@/utils/message-text';

/** How many days, including today, are booked with the phone at most. */
export const NOTIFICATION_DAYS = 28;

/**
 * Phones limit how many notifications can wait: an iPhone keeps 64 per app, and
 * Android allows 500 alarms. Both numbers leave some room.
 */
export const MAX_WAITING = { ios: 60, android: 300 };

/** More messages a day means fewer days that fit within the phone's limit. */
export function getDaysAhead(messagesPerDay: number, maxWaiting: number) {
  return Math.min(
    NOTIFICATION_DAYS,
    Math.floor(maxWaiting / Math.max(messagesPerDay, 1)),
  );
}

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
  maxWaiting = MAX_WAITING.android,
): Promise<PlannedNotification[]> {
  const settings = await getNotificationSettings(db);
  const perDay =
    (await getExtraTimes(db)).length +
    Number(settings.morning.enabled) +
    Number(settings.night.enabled);
  if (perDay === 0) return [];

  const today = toDateKey(now);
  await ensureSchedule(db, today);
  const lastDate = addDays(today, getDaysAhead(perDay, maxWaiting) - 1);
  const schedule = await getSchedule(db, today, lastDate);
  const extras = await getExtraSchedule(db, today, lastDate);
  const text = getText(language);
  const messages = new Map((await getMessages(db)).map((m) => [m.id, m]));

  const due = [
    ...schedule
      .filter(({ slot }) => settings[slot].enabled)
      .map((entry) => ({
        ...entry,
        kind: entry.slot,
        time: settings[entry.slot].time,
      })),
    ...extras.map((entry) => ({ ...entry, kind: 'extra' })),
  ];

  return due.flatMap(({ date, kind, time, messageId }) => {
    const message = messages.get(messageId);
    if (!message) return [];

    const fireAt = toMoment(date, time);
    const religionName =
      text.religions[message.religionId] ?? message.religionName;
    const { words, source } = getEasyText(message, text);
    return {
      id: [
        kind,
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
