import { useEffect, useState } from 'react';

const ONE_MINUTE = 60_000;

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Returns a greeting and today's date, kept current while the app is open. */
export function useDayPart() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), ONE_MINUTE);
    return () => clearInterval(timer);
  }, []);

  return {
    greeting: getGreeting(now.getHours()),
    dateLabel: now.toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }),
  };
}
