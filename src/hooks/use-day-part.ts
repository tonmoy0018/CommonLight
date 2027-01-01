import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useLanguage } from '@/hooks/use-language';
import { toDateKey } from '@/utils/local-date';

const ONE_MINUTE = 60_000;

function getPartOfDay(hour: number) {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

/** Returns a greeting and today's date, kept current while the app is open. */
export function useDayPart() {
  const { text, locale } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = setInterval(update, ONE_MINUTE);
    // Timers pause in the background, so check again when the app returns.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return {
    greeting: text.today.greetings[getPartOfDay(now.getHours())],
    dateKey: toDateKey(now),
    dateLabel: now.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  };
}
