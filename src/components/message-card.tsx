import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import type { Message, Slot } from '@/types/content';
import { getEasyText } from '@/utils/message-text';

type MessageCardProps = {
  slot: Slot;
  /** The time of an extra message, which is neither morning nor night. */
  extraTime?: string;
  message: Message;
  onOpen: () => void;
};

/** A short view of one of the day's messages. Tapping anywhere opens it. */
export function MessageCard({
  slot,
  extraTime,
  message,
  onOpen,
}: MessageCardProps) {
  const { colors } = useTheme();
  const panel = colors[slot];
  const { text } = useLanguage();
  const { words, source } = getEasyText(message, text);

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
          <Icon name={extraTime ? 'extra' : slot} color={panel.accent} size={20} />
          <AppText variant="caption" tone="accent" panel={panel}>
            {extraTime ?? text.slots[slot]}
          </AppText>
        </View>
        <AppText variant="caption" tone="textSecondary" panel={panel}>
          {text.religions[message.religionId] ?? message.religionName}
        </AppText>
        <AppText variant="quote" panel={panel}>
          {words}
        </AppText>
        <AppText variant="caption" tone="textSecondary" panel={panel}>
          {source}
        </AppText>
        <View style={styles.action}>
          <Button
            label={text.today.openMessage}
            accessibilityLabel={
              extraTime
                ? `${text.today.openMessage}, ${extraTime}`
                : text.today.openMessageLabel[slot]
            }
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
