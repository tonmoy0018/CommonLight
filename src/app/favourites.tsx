import { useRouter } from 'expo-router';
import { type SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { Spacing } from '@/constants/theme';
import { useDatabaseRead } from '@/hooks/use-database-read';
import { useLanguage } from '@/hooks/use-language';
import { setFavourite } from '@/services/favourites';
import { getMessages } from '@/services/messages';
import type { Message } from '@/types/content';
import { getEasyText } from '@/utils/message-text';

const readFavourites = (db: SQLiteDatabase) =>
  getMessages(db, { favouritesOnly: true });

export default function FavouritesScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const favourites = useDatabaseRead(readFavourites);
  const { common, favourites: text } = useLanguage().text;

  /** A removed message stays on the page, so a mistake is easy to undo. */
  async function toggle(message: Message) {
    if (favourites.status !== 'ready') return;
    const isFavourite = !message.isFavourite;
    try {
      await setFavourite(db, message.id, isFavourite);
      favourites.setData(
        favourites.data.map((item) =>
          item.id === message.id ? { ...item, isFavourite } : item,
        ),
      );
    } catch (error) {
      console.error('Could not save the favourite', error);
      Alert.alert(text.notSavedTitle, text.notSavedText);
    }
  }

  return (
    <Screen hasHeader>
      {favourites.status === 'loading' && (
        <LoadingMessage label={text.loading} />
      )}
      {favourites.status === 'error' && (
        <StateMessage
          title={text.errorTitle}
          text={common.dataIsSafe}
          actionLabel={common.tryAgain}
          onAction={favourites.retry}
        />
      )}
      {favourites.status === 'ready' && favourites.data.length === 0 && (
        <StateMessage
          title={text.emptyTitle}
          text={text.emptyText}
          actionLabel={common.goToToday}
          onAction={() => router.dismissTo('/')}
        />
      )}
      {favourites.status === 'ready' &&
        favourites.data.map((message) => (
          <FavouriteCard
            key={message.id}
            message={message}
            onOpen={() =>
              router.navigate({
                pathname: '/message/[id]',
                params: { id: message.id },
              })
            }
            onToggle={() => void toggle(message)}
          />
        ))}
    </Screen>
  );
}

type FavouriteCardProps = {
  message: Message;
  onOpen: () => void;
  onToggle: () => void;
};

function FavouriteCard({ message, onOpen, onToggle }: FavouriteCardProps) {
  const { isFavourite, sourceReference } = message;
  const appText = useLanguage().text;
  const { favourites: text, religions } = appText;
  const { words, source } = getEasyText(message, appText);

  return (
    <Card>
      <View style={[styles.text, !isFavourite && styles.removed]}>
        <AppText variant="caption" tone="accent">
          {religions[message.religionId] ?? message.religionName}
        </AppText>
        <AppText>{words}</AppText>
        <AppText variant="caption" tone="textSecondary">
          {source}
        </AppText>
      </View>
      <View style={styles.actions}>
        {isFavourite && (
          <Button
            label={text.read}
            accessibilityLabel={text.readLabel(sourceReference)}
            onPress={onOpen}
          />
        )}
        <Button
          label={isFavourite ? text.remove : text.addBack}
          accessibilityLabel={
            isFavourite
              ? text.removeLabel(sourceReference)
              : text.addBackLabel(sourceReference)
          }
          onPress={onToggle}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  text: {
    gap: Spacing.sm,
  },
  removed: {
    opacity: 0.5,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
});
