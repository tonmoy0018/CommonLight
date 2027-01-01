import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { MessageCard } from '@/components/message-card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import {
  MAX_CONTENT_WIDTH,
  MAX_WIDE_CONTENT_WIDTH,
  Spacing,
  WIDE_LAYOUT_WIDTH,
} from '@/constants/theme';
import { useDailyMessages } from '@/hooks/use-daily-messages';
import { useDayPart } from '@/hooks/use-day-part';
import type { DailyMessages } from '@/types/schedule';

export default function TodayScreen() {
  const { greeting, dateKey, dateLabel } = useDayPart();
  const daily = useDailyMessages(dateKey);
  const isWide = useWindowDimensions().width >= WIDE_LAYOUT_WIDTH;

  return (
    <Screen maxWidth={isWide ? MAX_WIDE_CONTENT_WIDTH : MAX_CONTENT_WIDTH}>
      <View style={styles.header}>
        <AppText variant="caption" tone="textSecondary">
          {dateLabel}
        </AppText>
        <AppText variant="title">{greeting}</AppText>
      </View>

      {daily.status === 'loading' && (
        <LoadingMessage label="Loading today’s messages…" />
      )}
      {daily.status === 'error' && (
        <StateMessage
          title="Today’s messages did not load"
          text="Your saved data is still on this phone. Please try again."
          actionLabel="Try again"
          onAction={daily.retry}
        />
      )}
      {daily.status === 'ready' && (
        <TodaysMessages
          messages={daily.messages}
          isWide={isWide}
          onRetry={daily.retry}
        />
      )}
    </Screen>
  );
}

type TodaysMessagesProps = {
  messages: DailyMessages;
  isWide: boolean;
  onRetry: () => void;
};

function TodaysMessages({ messages, isWide, onRetry }: TodaysMessagesProps) {
  const router = useRouter();

  if (!messages.morning && !messages.night) {
    return (
      <StateMessage
        title="No messages for today"
        text="There is nothing planned for today yet."
        actionLabel="Check again"
        onAction={onRetry}
      />
    );
  }

  return (
    <View style={[styles.cards, isWide && styles.cardsWide]}>
      {(['morning', 'night'] as const).map((slot) => {
        const message = messages[slot];
        if (!message) return null;
        return (
          <View key={slot} style={isWide && styles.column}>
            <MessageCard
              slot={slot}
              message={message}
              onOpen={() =>
                router.navigate({
                  pathname: '/message/[id]',
                  params: { id: message.id },
                })
              }
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.xs,
  },
  cards: {
    gap: Spacing.lg,
  },
  cardsWide: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
  },
});
