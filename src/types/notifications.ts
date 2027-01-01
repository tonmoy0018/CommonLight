import type { Slot } from '@/types/content';

/** A time of day on the phone's clock, written as HH:MM in 24-hour form. */
export type TimeOfDay = string;

export type SlotSetting = {
  enabled: boolean;
  time: TimeOfDay;
};

export type NotificationSettings = Record<Slot, SlotSetting>;

/**
 * - allowed: the phone will show our notifications.
 * - can_ask: the app may still show the phone's permission question.
 * - blocked: only the phone's own settings can allow them now.
 */
export type NotificationAccess = 'allowed' | 'can_ask' | 'blocked';
