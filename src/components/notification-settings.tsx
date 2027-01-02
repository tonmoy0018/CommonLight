import { Platform, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { TimeRow } from '@/components/time-row';
import { Spacing } from '@/constants/theme';
import { useDatabaseRead } from '@/hooks/use-database-read';
import { useLanguage } from '@/hooks/use-language';
import { useNotificationSettings } from '@/hooks/use-notification-settings';
import { useTheme } from '@/hooks/use-theme';
import { getExtraTimes } from '@/services/extra-messages';
import { getDaysAhead, MAX_WAITING } from '@/services/notification-planner';
import type { Slot } from '@/types/content';
import type { SlotSetting } from '@/types/notifications';

/** The notification part of the Settings tab. */
export function NotificationSettingsSection() {
  const { settings, access, changeSlot, allowNotifications } =
    useNotificationSettings();
  const { notifications: text } = useLanguage().text;
  const extraTimes = useDatabaseRead(getExtraTimes);
  if (!settings) return null;

  const messagesPerDay =
    (extraTimes.status === 'ready' ? extraTimes.data.length : 0) +
    Number(settings.morning.enabled) +
    Number(settings.night.enabled);
  const daysAhead = getDaysAhead(
    messagesPerDay,
    Platform.OS === 'ios' ? MAX_WAITING.ios : MAX_WAITING.android,
  );

  return (
    <View style={styles.section}>
      <AppText variant="heading">{text.title}</AppText>

      {messagesPerDay > 0 && access !== 'allowed' && (
        <Card accessibilityLiveRegion="polite">
          <AppText>{text.blockedText}</AppText>
          <Button
            label={access === 'blocked' ? text.openSettings : text.allow}
            onPress={() => void allowNotifications()}
          />
        </Card>
      )}

      {(['morning', 'night'] as const).map((slot) => (
        <SlotCard
          key={slot}
          slot={slot}
          setting={settings[slot]}
          onChange={(change) => void changeSlot(slot, change)}
        />
      ))}

      <AppText variant="caption" tone="textSecondary">
        {Platform.OS === 'android' && `${text.lateNote} `}
        {text.openAppNote(daysAhead)}
      </AppText>
    </View>
  );
}

type SlotCardProps = {
  slot: Slot;
  setting: SlotSetting;
  onChange: (change: Partial<SlotSetting>) => void;
};

function SlotCard({ slot, setting, onChange }: SlotCardProps) {
  const { colors } = useTheme();
  const { notifications: text, slotMessages } = useLanguage().text;
  const label = slotMessages[slot];

  return (
    <Card style={styles.card}>
      <View style={styles.switchRow}>
        <Icon name={slot} color={colors.accent} size={20} />
        <AppText style={styles.label}>{label}</AppText>
        <Switch
          accessibilityLabel={label}
          value={setting.enabled}
          onValueChange={(enabled) => onChange({ enabled })}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={colors.surface}
          ios_backgroundColor={colors.border}
        />
      </View>
      <TimeRow
        label={text.time}
        accessibilityLabel={text.timeLabel[slot]}
        time={setting.time}
        onChange={(time) => onChange({ time })}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.md,
  },
  card: {
    paddingVertical: Spacing.sm,
    gap: 0,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: Spacing.sm,
  },
  label: {
    flex: 1,
  },
});
