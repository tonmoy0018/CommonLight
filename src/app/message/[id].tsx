import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { Spacing } from '@/constants/theme';
import { useMessage } from '@/hooks/use-message';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import type { Message } from '@/types/content';

export default function MessageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { text } = useLanguage();
  const result = useMessage(id);

  return (
    <Screen hasHeader>
      {result.status === 'loading' && (
        <LoadingMessage label={text.message.loading} />
      )}
      {result.status === 'error' && (
        <StateMessage
          title={text.message.errorTitle}
          text={text.common.dataIsSafe}
          actionLabel={text.common.tryAgain}
          onAction={result.retry}
        />
      )}
      {result.status === 'missing' && (
        <StateMessage
          title={text.message.missingTitle}
          text={text.message.missingText}
          actionLabel={text.common.goToToday}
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
  const { message: text, religions, slotMessages } = useLanguage().text;
  const panel = colors[message.slot];

  return (
    <>
      <Stack.Screen options={{ title: slotMessages[message.slot] }} />

      <AppText variant="caption" tone="accent">
        {religions[message.religionId] ?? message.religionName}
      </AppText>

      <Card
        style={{ backgroundColor: panel.surface, borderColor: panel.border }}
      >
        <AppText variant="caption" tone="accent" panel={panel}>
          {message.textKind === 'direct_quote' ? text.quotation : text.ownWords}
        </AppText>
        <AppText variant="quote" panel={panel}>
          {message.fullText}
        </AppText>
        {message.simpleText && (
          <>
            <AppText variant="caption" tone="accent" panel={panel}>
              {text.simpleEnglish}
            </AppText>
            <AppText panel={panel}>{message.simpleText}</AppText>
          </>
        )}
      </Card>

      <View style={styles.group}>
        <Button
          icon={message.isFavourite ? 'check' : 'favourite'}
          label={
            message.isFavourite ? text.savedFavourite : text.addFavourite
          }
          accessibilityLabel={text.favouriteLabel}
          accessibilityState={{ selected: message.isFavourite }}
          onPress={onToggleFavourite}
        />
        {favouriteFailed && (
          <AppText accessibilityLiveRegion="polite" variant="caption">
            {text.favouriteFailed}
          </AppText>
        )}
      </View>

      <View style={styles.group}>
        <AppText variant="heading">{text.meaning}</AppText>
        <AppText>{message.explanation}</AppText>
      </View>

      <Card>
        <Detail label={text.source} value={message.sourceReference} />
        {message.translationTitle && (
          <Detail label={text.book} value={message.translationTitle} />
        )}
        {message.translatorName && (
          <Detail label={text.translator} value={message.translatorName} />
        )}
        {message.verificationStatus === 'needs_review' && (
          <Detail
            label={text.beingChecked}
            value={text.beingCheckedText}
          />
        )}
      </Card>

      {text.languageNote !== '' && (
        <AppText variant="caption" tone="textSecondary">
          {text.languageNote}
        </AppText>
      )}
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
