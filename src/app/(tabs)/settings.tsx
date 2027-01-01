import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { NotificationSettingsSection } from '@/components/notification-settings';
import { OptionRow } from '@/components/option-row';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  APPEARANCE_PREFERENCES,
  type AppearancePreference,
} from '@/types/settings';

const APPEARANCE_LABELS: Record<AppearancePreference, string> = {
  system: 'Match my phone',
  light: 'Light',
  dark: 'Dark',
};

export default function SettingsScreen() {
  const { preference, setPreference } = useTheme();

  return (
    <Screen>
      <AppText variant="title">Settings</AppText>

      <NotificationSettingsSection />

      <View style={styles.section}>
        <AppText variant="heading">Appearance</AppText>
        <Card accessibilityRole="radiogroup" style={styles.options}>
          {APPEARANCE_PREFERENCES.map((option) => (
            <OptionRow
              key={option}
              label={APPEARANCE_LABELS[option]}
              selected={option === preference}
              onPress={() => void setPreference(option)}
            />
          ))}
        </Card>
        <AppText variant="caption" tone="textSecondary">
          Saved on this phone only.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.md,
  },
  options: {
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
});
