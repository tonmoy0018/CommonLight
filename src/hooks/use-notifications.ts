import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { onNotificationTap, syncNotifications } from '@/services/notifications';

/** Keeps notifications booked ahead, and opens the message when one is tapped. */
export function useNotifications() {
  const db = useSQLiteContext();
  const router = useRouter();

  useEffect(() => {
    const sync = () => {
      syncNotifications(db).catch((error) =>
        console.error('Could not update the notifications', error),
      );
    };

    sync();
    // Also covers a new time zone, and permission changed in the phone's settings.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => subscription.remove();
  }, [db]);

  useEffect(() => {
    const subscription = onNotificationTap((id) =>
      router.navigate({ pathname: '/message/[id]', params: { id } }),
    );
    return () => subscription.remove();
  }, [router]);
}
