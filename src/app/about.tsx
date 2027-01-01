import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';

export default function AboutScreen() {
  const { about: text } = useLanguage().text;
  return (
    <Screen hasHeader>
      <View style={styles.section}>
        <AppText variant="title">CommonLight</AppText>
        <AppText variant="caption" tone="textSecondary">
          {text.version(Constants.expoConfig?.version ?? '')}
        </AppText>
      </View>
      {text.sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <AppText variant="heading">{section.title}</AppText>
          <AppText>{section.text}</AppText>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.sm,
  },
});
