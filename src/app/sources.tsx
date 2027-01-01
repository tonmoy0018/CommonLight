import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { Spacing } from '@/constants/theme';
import { useDatabaseRead } from '@/hooks/use-database-read';
import { getSources } from '@/services/sources';
import type { SourceGroup } from '@/types/sources';

export default function SourcesScreen() {
  const sources = useDatabaseRead(getSources);

  return (
    <Screen hasHeader>
      {sources.status === 'loading' && (
        <LoadingMessage label="Loading the sources…" />
      )}
      {sources.status === 'error' && (
        <StateMessage
          title="The sources did not load"
          text="Your saved data is still on this phone. Please try again."
          actionLabel="Try again"
          onAction={sources.retry}
        />
      )}
      {sources.status === 'ready' && (
        <>
          <AppText>
            Quotations are copied from the published books below. The short
            messages and explanations are our own words. They have not been
            reviewed by scholars of each tradition yet.
          </AppText>
          {sources.data.map((group) => (
            <SourceGroupCard key={group.religionId} group={group} />
          ))}
        </>
      )}
    </Screen>
  );
}

function SourceGroupCard({ group }: { group: SourceGroup }) {
  return (
    <Card style={styles.card}>
      <AppText variant="heading">{group.religionName}</AppText>
      {group.books.map(({ id, title, translator, year }) => (
        <View key={id}>
          <AppText>{year ? `${title}, ${year}` : title}</AppText>
          <AppText variant="caption" tone="textSecondary">
            {translator ? `Translator: ${translator}` : 'Written in English'}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
  },
});
