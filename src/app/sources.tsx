import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { LoadingMessage, StateMessage } from '@/components/state-message';
import { Spacing } from '@/constants/theme';
import { useDatabaseRead } from '@/hooks/use-database-read';
import { useLanguage } from '@/hooks/use-language';
import { getSources } from '@/services/sources';
import type { SourceGroup } from '@/types/sources';

export default function SourcesScreen() {
  const sources = useDatabaseRead(getSources);
  const { common, sources: text } = useLanguage().text;

  return (
    <Screen hasHeader>
      {sources.status === 'loading' && (
        <LoadingMessage label={text.loading} />
      )}
      {sources.status === 'error' && (
        <StateMessage
          title={text.errorTitle}
          text={common.dataIsSafe}
          actionLabel={common.tryAgain}
          onAction={sources.retry}
        />
      )}
      {sources.status === 'ready' && (
        <>
          <AppText>{text.intro}</AppText>
          {sources.data.map((group) => (
            <SourceGroupCard key={group.religionId} group={group} />
          ))}
        </>
      )}
    </Screen>
  );
}

function SourceGroupCard({ group }: { group: SourceGroup }) {
  const { religions, sources: text } = useLanguage().text;
  return (
    <Card style={styles.card}>
      <AppText variant="heading">
        {religions[group.religionId] ?? group.religionName}
      </AppText>
      {group.books.map(({ id, title, translator, year }) => (
        <View key={id}>
          <AppText>{year ? `${title}, ${year}` : title}</AppText>
          <AppText variant="caption" tone="textSecondary">
            {translator ? text.translator(translator) : text.writtenInEnglish}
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
