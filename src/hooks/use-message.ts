import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';

import { setFavourite } from '@/services/favourites';
import { getMessageById } from '@/services/messages';
import type { Message } from '@/types/content';

type State =
  | { status: 'loading' | 'error' | 'missing' }
  | { status: 'ready'; message: Message };

/** Loads one message and lets the reader add it to, or remove it from, favourites. */
export function useMessage(id: string) {
  const db = useSQLiteContext();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [favouriteFailed, setFavouriteFailed] = useState(false);
  const isSaving = useRef(false);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      try {
        const message = await getMessageById(db, id);
        if (!isCurrent) return;
        setState(message ? { status: 'ready', message } : { status: 'missing' });
      } catch (error) {
        console.error('Could not load the message', error);
        if (isCurrent) setState({ status: 'error' });
      }
    }

    void load();
    return () => {
      isCurrent = false;
    };
  }, [db, id, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }

  /** The button only changes once the choice is really saved. */
  async function toggleFavourite() {
    if (state.status !== 'ready' || isSaving.current) return;
    const { message } = state;
    const isFavourite = !message.isFavourite;

    isSaving.current = true;
    try {
      await setFavourite(db, message.id, isFavourite);
      setState({ status: 'ready', message: { ...message, isFavourite } });
      setFavouriteFailed(false);
    } catch (error) {
      console.error('Could not save the favourite', error);
      setFavouriteFailed(true);
    }
    isSaving.current = false;
  }

  return { ...state, favouriteFailed, retry, toggleFavourite };
}
