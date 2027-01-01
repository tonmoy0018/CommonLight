import { useCalendars, useLocales } from 'expo-localization';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, type ReactNode, useState } from 'react';
import { Alert } from 'react-native';

import { type AppText, getText, pickLanguage } from '@/i18n';
import { syncNotifications } from '@/services/notifications';
import {
  getLanguagePreference,
  saveLanguagePreference,
} from '@/services/settings';
import type { Language, LanguagePreference } from '@/types/language';

type LanguageContextValue = {
  language: Language;
  text: AppText;
  /** For writing dates and times, such as "en-GB" or "bn". */
  locale: string;
  uses24HourClock: boolean;
  preference: LanguagePreference;
  setPreference: (preference: LanguagePreference) => Promise<void>;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Shares the chosen language with every screen and saves changes to SQLite. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const phoneLocales = useLocales();
  const uses24HourClock = useCalendars()[0]?.uses24hourClock ?? false;
  const [preference, setPreferenceState] = useState(() =>
    getLanguagePreference(db),
  );

  const language = pickLanguage(
    preference,
    phoneLocales.map((item) => item.languageCode),
  );
  const text = getText(language);
  // Keep the phone's regional style, such as British dates, where it fits.
  const locale =
    phoneLocales.find((item) => item.languageCode === language)?.languageTag ??
    language;

  async function setPreference(next: LanguagePreference) {
    const previous = preference;
    setPreferenceState(next);
    try {
      await saveLanguagePreference(db, next);
    } catch (error) {
      console.error('Could not save the language setting', error);
      setPreferenceState(previous);
      Alert.alert(text.settings.notSavedTitle, text.settings.languageNotSaved);
      return;
    }
    try {
      // Notifications that are already booked still use the old language.
      await syncNotifications(db);
    } catch (error) {
      console.error('Could not update the notifications', error);
      Alert.alert(
        text.notifications.notUpdatedTitle,
        text.notifications.notUpdatedText,
      );
    }
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        text,
        locale,
        uses24HourClock,
        preference,
        setPreference,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
