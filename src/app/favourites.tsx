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
import { setFavourite } from '@/services/favourites';
import { getMessages } from '@/services/messages';
import type { Message } from '@/types/content';

const readFavourites = (db: SQLiteDatabase) =>
  getMessages(db, { favouritesOnly: true });

export default function FavouritesScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const favourites = useDatabaseRead(readFavourites);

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
      Alert.alert('Not saved', 'Your change could not be saved.');
    }
  }

  return (
    <Screen hasHeader>
      {favourites.status === 'loading' && (
        <LoadingMessage label="Loading your favourites…" />
      )}
      {favourites.status === 'error' && (
        <StateMessage
          title="Your favourites did not load"
          text="They are still saved on this phone. Please try again."
          actionLabel="Try again"
          onAction={favourites.retry}
        />
      )}
      {favourites.status === 'ready' && favourites.data.length === 0 && (
        <StateMessage
          title="No favourites yet"
          text="Open a message and tap “Add to favourites” to keep it here."
          actionLabel="Go to today’s messages"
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
  const { concept, isFavourite } = message;

  return (
    <Card>
      <View style={[styles.text, !isFavourite && styles.removed]}>
        <AppText variant="caption" tone="accent">
          {message.religionName}
        </AppText>
        <AppText variant="heading">{concept}</AppText>
        <AppText>{message.shortMessage}</AppText>
        <AppText variant="caption" tone="textSecondary">
          {message.sourceReference}
        </AppText>
      </View>
      <View style={styles.actions}>
        {isFavourite && (
          <Button
            label="Read"
            accessibilityLabel={`Read ${concept}`}
            onPress={onOpen}
          />
        )}
        <Button
          label={isFavourite ? 'Remove' : 'Removed. Add back'}
          accessibilityLabel={
            isFavourite
              ? `Remove ${concept} from favourites`
              : `Add ${concept} back to favourites`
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
