import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Spacing } from '@/constants/theme';
import { useDailyMessages } from '@/hooks/use-daily-messages';
import { useDayPart } from '@/hooks/use-day-part';
import { useTheme } from '@/hooks/use-theme';
import type { Message } from '@/types/content';

export default function TodayScreen() {
  const { greeting, dateKey, dateLabel } = useDayPart();
  const daily = useDailyMessages(dateKey);

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" tone="textSecondary">
          {dateLabel}
        </AppText>
        <AppText variant="title">{greeting}</AppText>
      </View>

      {daily.status === 'ready' && (
        <>
          <MessageCard
            icon="morning"
            title="Morning"
            message={daily.messages.morning}
          />
          <MessageCard
            icon="night"
            title="Night"
            message={daily.messages.night}
          />
        </>
      )}
      {daily.status === 'error' && (
        <AppText tone="textSecondary">
          Today’s teachings could not be loaded. Please close the app and open it
          again.
        </AppText>
      )}
    </Screen>
  );
}

type MessageCardProps = {
  icon: IconName;
  title: string;
  message: Message | null;
};

function MessageCard({ icon, title, message }: MessageCardProps) {
  const { colors } = useTheme();
  if (!message) return null;

  return (
    <Card>
      <View style={styles.cardHeader}>
        <Icon name={icon} color={colors.accent} size={20} />
        <AppText variant="caption" tone="accent">
          {title} · {message.religionName}
        </AppText>
      </View>
      <AppText variant="heading">{message.concept}</AppText>
      <AppText>{message.shortMessage}</AppText>
      <AppText variant="caption" tone="textSecondary">
        {message.sourceReference}
      </AppText>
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
