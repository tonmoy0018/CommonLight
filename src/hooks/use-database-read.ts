import { useFocusEffect } from 'expo-router';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

type State<T> = { status: 'loading' | 'error' } | { status: 'ready'; data: T };

/**
 * Reads from the database each time the screen comes into view, so that changes
 * made on another screen appear. Pass a function that is defined outside the
 * component, because a new function on every render would read again each time.
 */
export function useDatabaseRead<T>(read: (db: SQLiteDatabase) => Promise<T>) {
  const db = useSQLiteContext();
  const [state, setState] = useState<State<T>>({ status: 'loading' });

  const load = useCallback(() => {
    let isCurrent = true;
    read(db)
      .then((data) => {
        if (isCurrent) setState({ status: 'ready', data });
      })
      .catch((error) => {
        console.error('Could not read from the database', error);
        if (isCurrent) setState({ status: 'error' });
      });
    return () => {
      isCurrent = false;
    };
  }, [db, read]);

  useFocusEffect(load);

  function retry() {
    setState({ status: 'loading' });
    load();
  }

  /** Shows a change straight away, without reading everything again. */
  function setData(data: T) {
    setState({ status: 'ready', data });
  }

  return { ...state, retry, setData };
}
