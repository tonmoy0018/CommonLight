import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { Spacing } from '@/constants/theme';
import { useMessage } from '@/hooks/use-message';
import { useTheme } from '@/hooks/use-theme';
import type { Message, Slot } from '@/types/content';

const SCREEN_TITLES: Record<Slot, string> = {
  morning: 'Morning message',
  night: 'Night message',
};

export default function MessageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const result = useMessage(id);

  return (
    <Screen hasHeader>
      {result.status === 'loading' && (
        <LoadingMessage label="Loading the message…" />
      )}
      {result.status === 'error' && (
        <StateMessage
          title="This message did not load"
          text="Your saved data is still on this phone. Please try again."
          actionLabel="Try again"
          onAction={result.retry}
        />
      )}
      {result.status === 'missing' && (
        <StateMessage
          title="Message not found"
          text="This message is no longer in the app."
          actionLabel="Go to today’s messages"
          onAction={() => router.dismissTo('/')}
        />
      )}
      {result.status === 'ready' && (
        <MessageDetails
          message={result.message}
          favouriteFailed={result.favouriteFailed}
          onToggleFavourite={() => void result.toggleFavourite()}
        />
      )}
    </Screen>
  );
}

type MessageDetailsProps = {
  message: Message;
  favouriteFailed: boolean;
  onToggleFavourite: () => void;
};

function MessageDetails({
  message,
  favouriteFailed,
  onToggleFavourite,
}: MessageDetailsProps) {
  const { colors } = useTheme();
  const panel = colors[message.slot];

  return (
    <>
      <Stack.Screen options={{ title: SCREEN_TITLES[message.slot] }} />

      <View style={styles.group}>
        <AppText variant="caption" tone="accent">
          {message.religionName}
        </AppText>
        <AppText variant="title">{message.concept}</AppText>
      </View>

      <Card
        style={{ backgroundColor: panel.surface, borderColor: panel.border }}
      >
        <AppText variant="caption" tone="accent" panel={panel}>
          {message.textKind === 'direct_quote'
            ? 'Quotation'
            : 'In our own words, not a quotation'}
        </AppText>
        <AppText variant="quote" panel={panel}>
          {message.fullText}
        </AppText>
      </Card>

      <View style={styles.group}>
        <Button
          icon={message.isFavourite ? 'check' : 'favourite'}
          label={
            message.isFavourite ? 'Saved to favourites' : 'Add to favourites'
          }
          accessibilityLabel="Favourite"
          accessibilityState={{ selected: message.isFavourite }}
          onPress={onToggleFavourite}
        />
        {favouriteFailed && (
          <AppText accessibilityLiveRegion="polite" variant="caption">
            Your favourite could not be saved. Please try again.
          </AppText>
        )}
      </View>

      <View style={styles.group}>
        <AppText variant="heading">What it means</AppText>
        <AppText>{message.explanation}</AppText>
      </View>

      <Card>
        <Detail label="Source" value={message.sourceReference} />
        {message.translationTitle && (
          <Detail label="Book" value={message.translationTitle} />
        )}
        {message.translatorName && (
          <Detail label="Translator" value={message.translatorName} />
        )}
        {message.verificationStatus === 'needs_review' && (
          <Detail
            label="Still being checked"
            value={
              message.verificationNote ??
              'Part of this text or its source is not confirmed yet.'
            }
          />
        )}
      </Card>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <AppText variant="caption" tone="textSecondary">
        {label}
      </AppText>
      <AppText>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.sm,
  },
});
