import type { ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getText, pickLanguage } from '@/i18n';
import { getPhoneLanguages } from '@/services/language';

/**
 * Shown if the app cannot start. It reads the phone's settings directly because
 * the saved appearance and language may be what failed to load.
 */
export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  const colors = Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

  const text = getText(pickLanguage('system', getPhoneLanguages()));

  useEffect(() => {
    console.error(error);
    SplashScreen.hide();
  }, [error]);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <Text style={[Typography.heading, { color: colors.text }]}>
        {text.error.title}
      </Text>
      <Text style={[Typography.body, styles.message, { color: colors.textSecondary }]}>
        {text.error.text}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => void retry()}
        style={[styles.button, { backgroundColor: colors.accentSoft }]}
      >
        <Text style={[Typography.body, { color: colors.accent }]}>{text.common.tryAgain}</Text>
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
