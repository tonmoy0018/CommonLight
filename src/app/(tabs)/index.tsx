import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useDayPart } from '@/hooks/use-day-part';
import { useTheme } from '@/hooks/use-theme';
import { countMessages } from '@/services/messages';

export default function TodayScreen() {
  const db = useSQLiteContext();
  const { greeting, dateLabel } = useDayPart();
  const [savedCount, setSavedCount] = useState<number | null>(null);

  useEffect(() => {
    countMessages(db)
      .then(setSavedCount)
      .catch((error) => console.error('Could not count teachings', error));
  }, [db]);

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" tone="textSecondary">
          {dateLabel}
        </AppText>
        <AppText variant="title">{greeting}</AppText>
      </View>

      <MomentCard
        icon="morning"
        title="Morning"
        description="A teaching to carry into the day."
      />
      <MomentCard
        icon="night"
        title="Night"
        description="A reflection to think about before sleeping."
      />

      <AppText variant="caption" tone="textSecondary">
        {savedCount === null
          ? 'Loading teachings…'
          : `${savedCount} teachings are saved on this phone. You will be able to read them here soon.`}
      </AppText>
    </Screen>
  );
}

type MomentCardProps = {
  icon: IconName;
  title: string;
  description: string;
};

function MomentCard({ icon, title, description }: MomentCardProps) {
  const { colors } = useTheme();

  return (
    <Card>
      <View style={styles.cardHeader}>
        <Icon name={icon} color={colors.accent} />
        <AppText variant="heading">{title}</AppText>
      </View>
      <AppText tone="textSecondary">{description}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});
