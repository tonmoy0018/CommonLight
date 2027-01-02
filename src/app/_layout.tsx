import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { DATABASE_NAME } from '@/constants/database';
import { useLanguage } from '@/hooks/use-language';
import { useNotifications } from '@/hooks/use-notifications';
import { useTheme } from '@/hooks/use-theme';
import { AppearanceProvider } from '@/providers/appearance-provider';
import { LanguageProvider } from '@/providers/language-provider';
import { initializeDatabase } from '@/services/database';

// Expo Router shows this if a screen, or the database, fails to load.
export { ErrorScreen as ErrorBoundary } from '@/components/error-screen';

// Opening a message directly still puts Today behind it, so Back works.
export const unstable_settings = {
  anchor: '(tabs)',
};

// Keep the splash screen up until the saved colours are known.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase}>
      <LanguageProvider>
        <AppearanceProvider>
          <RootNavigator />
        </AppearanceProvider>
      </LanguageProvider>
    </SQLiteProvider>
  );
}

function RootNavigator() {
  const { colors, scheme } = useTheme();
  const { text } = useLanguage();
  useNotifications();

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.text },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="message/[id]"
          options={{ headerShown: true, title: text.message.title }}
        />
        <Stack.Screen
          name="favourites"
          options={{ headerShown: true, title: text.favourites.title }}
        />
        <Stack.Screen
          name="personalise"
          options={{ headerShown: true, title: text.personalise.title }}
        />
        <Stack.Screen
          name="sources"
          options={{ headerShown: true, title: text.sources.title }}
        />
        <Stack.Screen
          name="about"
          options={{ headerShown: true, title: text.about.title }}
        />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}
