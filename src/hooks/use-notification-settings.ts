import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, AppState, Linking } from 'react-native';

import {
  getNotificationSettings,
  saveNotificationSetting,
} from '@/services/notification-settings';
import {
  getNotificationAccess,
  requestNotificationAccess,
  syncNotifications,
} from '@/services/notifications';
import type { Slot } from '@/types/content';
import type {
  NotificationAccess,
  NotificationSettings,
  SlotSetting,
} from '@/types/notifications';

/** Reads and changes the notification settings. Settings are null while loading. */
export function useNotificationSettings() {
  const db = useSQLiteContext();
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [access, setAccess] = useState<NotificationAccess>('allowed');

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      try {
        const savedSettings = await getNotificationSettings(db);
        const currentAccess = await getNotificationAccess();
        if (!isCurrent) return;
        setSettings(savedSettings);
        setAccess(currentAccess);
      } catch (error) {
        console.error('Could not load the notification settings', error);
      }
    }

    void load();
    // The permission may have changed while the phone's settings were open.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void load();
    });
    return () => {
      isCurrent = false;
      subscription.remove();
    };
  }, [db]);

  async function changeSlot(slot: Slot, change: Partial<SlotSetting>) {
    if (!settings) return;
    const previous = settings[slot];
    const next = { ...previous, ...change };
    setSettings((all) => all && { ...all, [slot]: next });

    try {
      await saveNotificationSetting(db, slot, next);
    } catch (error) {
      console.error('Could not save the notification setting', error);
      setSettings((all) => all && { ...all, [slot]: previous });
      Alert.alert('Not saved', 'Your notification choice could not be saved.');
      return;
    }

    try {
      // Ask only when someone switches a notification on, so the reason is clear.
      if (change.enabled) setAccess(await requestNotificationAccess());
      await syncNotifications(db);
    } catch (error) {
      console.error('Could not update the notifications', error);
      Alert.alert(
        'Notifications not updated',
        'Your choice is saved. Please close the app and open it again to finish.',
      );
    }
  }

  /** Asks again if the phone allows it. Otherwise opens the phone's settings. */
  async function allowNotifications() {
    try {
      if (access === 'blocked') {
        await Linking.openSettings();
        return;
      }
      setAccess(await requestNotificationAccess());
      await syncNotifications(db);
    } catch (error) {
      console.error('Could not ask for permission', error);
      Alert.alert(
        'Something went wrong',
        'Please allow notifications for this app in your phone’s settings.',
      );
    }
  }

  return { settings, access, changeSlot, allowNotifications };
}
