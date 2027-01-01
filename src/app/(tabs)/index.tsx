import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useDayPart } from '@/hooks/use-day-part';
import { useTheme } from '@/hooks/use-theme';

export default function TodayScreen() {
  const { greeting, dateLabel } = useDayPart();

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
        Your daily teachings will appear here once they are added to the app.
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
