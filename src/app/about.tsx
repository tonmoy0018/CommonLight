import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';

const SECTIONS = [
  {
    title: 'What it is',
    text: 'CommonLight shares one short message each morning and one each night, from many religions and from philosophers.',
  },
  {
    title: 'How messages are chosen',
    text: 'The app plans the days ahead so that you hear from every tradition. You get new messages first, and older ones return only when all have been used.',
  },
  {
    title: 'Your privacy',
    text: 'There is no account. Your settings and favourites stay on this phone, and the messages work without the internet.',
  },
  {
    title: 'A starting point',
    text: 'A short message cannot explain a whole tradition. Every message names its source, so you can read more in the original.',
  },
];

export default function AboutScreen() {
  return (
    <Screen hasHeader>
      <View style={styles.section}>
        <AppText variant="title">CommonLight</AppText>
        <AppText variant="caption" tone="textSecondary">
          Version {Constants.expoConfig?.version}
        </AppText>
      </View>
      {SECTIONS.map(({ title, text }) => (
        <View key={title} style={styles.section}>
          <AppText variant="heading">{title}</AppText>
          <AppText>{text}</AppText>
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
