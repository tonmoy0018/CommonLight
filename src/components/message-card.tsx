import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Message, Slot } from '@/types/content';

const SLOT_LABELS: Record<Slot, string> = {
  morning: 'Morning',
  night: 'Night',
};

type MessageCardProps = {
  slot: Slot;
  message: Message;
  onOpen: () => void;
};

/** A short view of one of the day's messages. Tapping anywhere opens it. */
export function MessageCard({ slot, message, onOpen }: MessageCardProps) {
  const { colors } = useTheme();
  const panel = colors[slot];
  const label = SLOT_LABELS[slot];

  return (
    // Screen readers use the button inside, so the card itself stays silent.
    <Pressable
      accessible={false}
      focusable={false}
      onPress={onOpen}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <Card
        style={[
          styles.card,
          { backgroundColor: panel.surface, borderColor: panel.border },
        ]}
      >
        <View style={styles.label}>
          <Icon name={slot} color={panel.accent} size={20} />
          <AppText variant="caption" tone="accent" panel={panel}>
            {label}
          </AppText>
        </View>
        <AppText variant="caption" tone="textSecondary" panel={panel}>
          {message.religionName}
        </AppText>
        <AppText variant="heading" panel={panel}>
          {message.concept}
        </AppText>
        <AppText panel={panel}>{message.shortMessage}</AppText>
        <AppText variant="caption" tone="textSecondary" panel={panel}>
          {message.sourceReference}
        </AppText>
        <View style={styles.action}>
          <Button
            label="Read full message"
            accessibilityLabel={`Read full ${slot} message`}
            panel={panel}
            onPress={onOpen}
          />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.8,
  },
  card: {
    flexGrow: 1,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  action: {
    // Lines up the buttons when two cards of different lengths sit side by side.
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingTop: Spacing.sm,
  },
});
