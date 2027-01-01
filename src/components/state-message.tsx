import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Shown while content is being read from the phone. */
export function LoadingMessage({ label }: { label: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
      <AppText tone="textSecondary" style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

type StateMessageProps = {
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
};

/** Explains why there is nothing to show, and offers a way forward. */
export function StateMessage({
  title,
  text,
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <View style={styles.container}>
      <AppText variant="heading" style={styles.text}>
        {title}
      </AppText>
      <AppText tone="textSecondary" style={styles.text}>
        {text}
      </AppText>
      <Button label={actionLabel} onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  text: {
    textAlign: 'center',
  },
});
