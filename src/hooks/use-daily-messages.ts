import { useSQLiteContext } from 'expo-sqlite';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { getExtraMessagesForDate } from '@/services/extra-messages';
import { ensureSchedule, getMessagesForDate } from '@/services/schedule';
import type { DailyMessages, DateKey, ExtraMessage } from '@/types/schedule';

type State =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; messages: DailyMessages; extras: ExtraMessage[] };

/** Loads the messages for a day, and loads again when the day changes. */
export function useDailyMessages(date: DateKey) {
  const db = useSQLiteContext();
  const [result, setResult] = useState<State>({ status: 'loading' });

  const load = useCallback(() => {
    let isCurrent = true;

    async function read() {
      try {
        await ensureSchedule(db, date);
        const messages = await getMessagesForDate(db, date);
        const extras = await getExtraMessagesForDate(db, date);
        if (isCurrent) setResult({ status: 'ready', messages, extras });
      } catch (error) {
        console.error('Could not load the daily messages', error);
        if (isCurrent) setResult({ status: 'error' });
      }
    }

    void read();
    return () => {
      isCurrent = false;
    };
  }, [db, date]);

  // Runs again on coming back, because Settings can change the extra messages.
  useFocusEffect(load);

  function retry() {
    setResult({ status: 'loading' });
    load();
  }

  return { ...result, retry };
}
