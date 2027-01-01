import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { ensureSchedule, getMessagesForDate } from '@/services/schedule';
import type { DailyMessages, DateKey } from '@/types/schedule';

type State =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; messages: DailyMessages };

/** Loads the two messages for a day, and loads again when the day changes. */
export function useDailyMessages(date: DateKey) {
  const db = useSQLiteContext();
  const [result, setResult] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      try {
        await ensureSchedule(db, date);
        const messages = await getMessagesForDate(db, date);
        if (isCurrent) setResult({ status: 'ready', messages });
      } catch (error) {
        console.error('Could not load the daily messages', error);
        if (isCurrent) setResult({ status: 'error' });
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [db, date, attempt]);

  function retry() {
    setResult({ status: 'loading' });
    setAttempt((count) => count + 1);
  }

  return { ...result, retry };
}
