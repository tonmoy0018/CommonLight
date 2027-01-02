import { useRouter } from 'expo-router';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { LinkRow } from '@/components/link-row';
import { NotificationSettingsSection } from '@/components/notification-settings';
import { OptionRow } from '@/components/option-row';
import { Screen } from '@/components/screen';
import { SUGGESTION_EMAIL } from '@/constants/contact';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import { type Language, LANGUAGE_PREFERENCES } from '@/types/language';
import { APPEARANCE_PREFERENCES } from '@/types/settings';

/** Each language is written in its own words, so anyone can find theirs. */
const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  bn: 'বাংলা',
};

export default function SettingsScreen() {
  const { preference, setPreference } = useTheme();
  const language = useLanguage();
  const text = language.text.settings;
  const router = useRouter();

  /** Opens the person's own email app, so CommonLight itself sends nothing. */
  async function openSuggestions() {
    const subject = encodeURIComponent(text.suggestSubject);
    try {
      await Linking.openURL(`mailto:${SUGGESTION_EMAIL}?subject=${subject}`);
    } catch {
      // There is no email app, so show the address instead.
      Alert.alert(text.suggestLink, text.suggestText(SUGGESTION_EMAIL));
    }
  }

  const appearanceLabels = {
    system: text.matchPhone,
    light: text.light,
    dark: text.dark,
  };

  return (
    <Screen>
      <AppText variant="title">{text.title}</AppText>

      <NotificationSettingsSection />

      <View style={styles.section}>
        <AppText variant="heading">{text.messages}</AppText>
        <Card style={styles.options}>
          <LinkRow
            icon="personalise"
            label={text.personaliseLink}
            onPress={() => router.navigate('/personalise')}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">{text.language}</AppText>
        <Card accessibilityRole="radiogroup" style={styles.options}>
          {LANGUAGE_PREFERENCES.map((option) => (
            <OptionRow
              key={option}
              label={
                option === 'system' ? text.matchPhone : LANGUAGE_NAMES[option]
              }
              selected={option === language.preference}
              onPress={() => void language.setPreference(option)}
            />
          ))}
        </Card>
        <AppText variant="caption" tone="textSecondary">
          {text.languageNote}
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">{text.appearance}</AppText>
        <Card accessibilityRole="radiogroup" style={styles.options}>
          {APPEARANCE_PREFERENCES.map((option) => (
            <OptionRow
              key={option}
              label={appearanceLabels[option]}
              selected={option === preference}
              onPress={() => void setPreference(option)}
            />
          ))}
        </Card>
        <AppText variant="caption" tone="textSecondary">
          {text.savedOnPhone}
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="heading">{text.more}</AppText>
        <Card style={styles.options}>
          <LinkRow
            icon="favourite"
            label={language.text.favourites.title}
            onPress={() => router.navigate('/favourites')}
          />
          <LinkRow
            icon="sources"
            label={text.sourcesLink}
            onPress={() => router.navigate('/sources')}
          />
          <LinkRow
            icon="about"
            label={text.aboutLink}
            onPress={() => router.navigate('/about')}
          />
          <LinkRow
            icon="suggest"
            label={text.suggestLink}
            onPress={() => void openSuggestions()}
          />
        </Card>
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
