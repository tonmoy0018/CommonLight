import type { SQLiteDatabase } from 'expo-sqlite';

import { readSetting, writeSetting } from '@/services/settings';
import type { Slot } from '@/types/content';
import type { NotificationSettings, SlotSetting } from '@/types/notifications';
import { checkTime } from '@/utils/time-of-day';

/** Used until someone chooses. Nothing is sent before they switch it on. */
const DEFAULT_SETTINGS: NotificationSettings = {
  morning: { enabled: false, time: '08:00' },
  night: { enabled: false, time: '21:00' },
};

// Each slot has its own entry, so changing one can never undo the other.
const keyFor = (slot: Slot) => `notification_${slot}`;

export async function getNotificationSettings(
  db: SQLiteDatabase,
): Promise<NotificationSettings> {
  return {
    morning: await readSlotSetting(db, 'morning'),
    night: await readSlotSetting(db, 'night'),
  };
}

export async function saveNotificationSetting(
  db: SQLiteDatabase,
  slot: Slot,
  setting: SlotSetting,
): Promise<void> {
  checkTime(setting.time);
  await writeSetting(db, keyFor(slot), JSON.stringify(setting));
}

async function readSlotSetting(
  db: SQLiteDatabase,
  slot: Slot,
): Promise<SlotSetting> {
  const saved = await readSetting(db, keyFor(slot));
  return saved ? (JSON.parse(saved) as SlotSetting) : DEFAULT_SETTINGS[slot];
}
