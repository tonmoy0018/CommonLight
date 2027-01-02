import type { Message, Slot } from '@/types/content';
import type { TimeOfDay } from '@/types/notifications';

/** A calendar day in the phone's time zone, written as YYYY-MM-DD. */
export type DateKey = string;

export type ScheduleEntry = {
  date: DateKey;
  slot: Slot;
  messageId: string;
  religionId: string;
};

export type SchedulePreferences = {
  /** The religions to hear from, or null for every religion in the app. */
  religionIds: string[] | null;
};

/** A planned message beyond the morning and night ones. */
export type ExtraEntry = {
  date: DateKey;
  time: TimeOfDay;
  messageId: string;
  religionId: string;
};

export type ExtraMessage = { time: TimeOfDay; message: Message };

export type DailyMessages = Record<Slot, Message | null>;
