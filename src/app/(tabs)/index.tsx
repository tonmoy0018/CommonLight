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
import { useLanguage } from '@/hooks/use-language';
import type { DailyMessages } from '@/types/schedule';

export default function TodayScreen() {
  const { text } = useLanguage();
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
        <LoadingMessage label={text.today.loading} />
      )}
      {daily.status === 'error' && (
        <StateMessage
          title={text.today.errorTitle}
          text={text.common.dataIsSafe}
          actionLabel={text.common.tryAgain}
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
  const { text } = useLanguage();

  if (!messages.morning && !messages.night) {
    return (
      <StateMessage
        title={text.today.emptyTitle}
        text={text.today.emptyText}
        actionLabel={text.today.checkAgain}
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
