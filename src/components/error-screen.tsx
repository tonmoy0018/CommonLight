import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

/**
 * Shown if the app cannot start. It reads the phone's setting directly because
 * the saved appearance may be the thing that failed to load.
 */
export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  const colors = Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    console.error(error);
    SplashScreen.hide();
  }, [error]);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <Text style={[Typography.heading, { color: colors.text }]}>
        Something went wrong
      </Text>
      <Text style={[Typography.body, styles.message, { color: colors.textSecondary }]}>
        CommonLight could not open this screen. Please try again.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        style={[styles.button, { backgroundColor: colors.accentSoft }]}
      >
        <Text style={[Typography.body, { color: colors.accent }]}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  message: {
    textAlign: 'center',
  },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },
});
