import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { getText } from '@/i18n';
import { getCurrentLanguage } from '@/services/language';
import {
  findChanges,
  MAX_WAITING,
  planNotifications,
} from '@/services/notification-planner';
import type { NotificationAccess } from '@/types/notifications';

const CHANNEL_ID = 'daily-messages';

// Android groups notifications into channels, and iPhones do not. In Expo Go
// 58.0.7 every channel function fails, so there the default channel is used.
const USES_CHANNELS = Platform.OS === 'android' && !isRunningInExpoGo();

// Without this, a notification that arrives while the app is open stays hidden.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Checks whether the phone will show notifications, without asking anyone. */
export async function getNotificationAccess(): Promise<NotificationAccess> {
  const permission = await Notifications.getPermissionsAsync();
  const isAllowed =
    permission.granted ||
    permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  if (!isAllowed) return permission.canAskAgain ? 'can_ask' : 'blocked';
  if (!USES_CHANNELS) return 'allowed';

  // Android also lets people switch off one kind of notification.
  const channel = await Notifications.getNotificationChannelAsync(CHANNEL_ID);
  return channel?.importance === Notifications.AndroidImportance.NONE
    ? 'blocked'
    : 'allowed';
}

/** Shows the phone's permission question if it still can, and returns the result. */
export async function requestNotificationAccess(
  db: SQLiteDatabase,
): Promise<NotificationAccess> {
  const access = await getNotificationAccess();
  if (access !== 'can_ask') return access;

  // Android only shows the question once the app has a channel.
  await createChannel(db);
  await Notifications.requestPermissionsAsync();
  return getNotificationAccess();
}

let pendingSync: Promise<void> = Promise.resolve();

/**
 * Makes the phone's waiting notifications match the settings and the schedule.
 * It is safe to call at any time. Calls run one after another, and each one
 * reads the latest settings.
 */
export function syncNotifications(db: SQLiteDatabase): Promise<void> {
  const current = pendingSync
    .catch(() => undefined) // An earlier failure must not block this update.
    .then(() => updatePhone(db));
  pendingSync = current;
  return current;
}

async function updatePhone(db: SQLiteDatabase): Promise<void> {
  const now = new Date();
  const isAllowed = (await getNotificationAccess()) === 'allowed';
  const planned = isAllowed
    ? await planNotifications(
        db,
        now,
        getCurrentLanguage(db),
        Platform.OS === 'ios' ? MAX_WAITING.ios : MAX_WAITING.android,
      )
    : [];
  const booked = await Notifications.getAllScheduledNotificationsAsync();
  const { idsToCancel, toBook } = findChanges(
    planned,
    booked.map((request) => request.identifier),
    now,
  );

  for (const id of idsToCancel) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
  if (toBook.length > 0) await createChannel(db);
  for (const { id, messageId, title, body, fireAt } of toBook) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, sound: true, data: { messageId } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireAt,
        channelId: USES_CHANNELS ? CHANNEL_ID : undefined,
      },
    });
  }
}

/** Calls the function with the message ID whenever a notification is tapped. */
export function onNotificationTap(open: (messageId: string) => void) {
  function handle(response: Notifications.NotificationResponse) {
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    const messageId = response.notification.request.content.data?.messageId;
    Notifications.clearLastNotificationResponse();
    if (typeof messageId === 'string') open(messageId);
  }

  // The tap that started the app happened before anyone could listen for it.
  const firstResponse = Notifications.getLastNotificationResponse();
  if (firstResponse) handle(firstResponse);

  return Notifications.addNotificationResponseReceivedListener(handle);
}

/** Creates the channel, or updates its name after a change of language. */
async function createChannel(db: SQLiteDatabase): Promise<void> {
  if (!USES_CHANNELS) return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: getText(getCurrentLanguage(db)).notifications.channelName,
    importance: Notifications.AndroidImportance.HIGH,
  });
}
