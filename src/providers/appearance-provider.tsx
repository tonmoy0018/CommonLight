import { useSQLiteContext } from 'expo-sqlite';
import { createContext, type ReactNode, useState } from 'react';
import { Alert, useColorScheme } from 'react-native';

import { useLanguage } from '@/hooks/use-language';
import {
  getAppearancePreference,
  saveAppearancePreference,
} from '@/services/settings';
import type { AppearancePreference } from '@/types/settings';
import type { ColorScheme } from '@/types/theme';

type AppearanceContextValue = {
  scheme: ColorScheme;
  preference: AppearancePreference;
  setPreference: (preference: AppearancePreference) => Promise<void>;
};

export const AppearanceContext = createContext<AppearanceContextValue | null>(
  null,
);

/** Shares the chosen appearance with every screen and saves changes to SQLite. */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const { settings: text } = useLanguage().text;
  const phoneScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [preference, setPreferenceState] = useState(() =>
    getAppearancePreference(db),
  );

  async function setPreference(next: AppearancePreference) {
    const previous = preference;
    setPreferenceState(next);
    try {
      await saveAppearancePreference(db, next);
    } catch (error) {
      console.error('Could not save the appearance setting', error);
      setPreferenceState(previous);
      Alert.alert(text.notSavedTitle, text.appearanceNotSaved);
    }
  }

  const scheme = preference === 'system' ? phoneScheme : preference;

  return (
    <AppearanceContext.Provider value={{ scheme, preference, setPreference }}>
      {children}
    </AppearanceContext.Provider>
  );
}
