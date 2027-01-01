import type { Message, Slot } from '@/types/content';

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

export type DailyMessages = Record<Slot, Message | null>;
