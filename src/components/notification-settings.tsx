import { Platform, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { TimeRow } from '@/components/time-row';
import { Spacing } from '@/constants/theme';
import { useNotificationSettings } from '@/hooks/use-notification-settings';
import { useTheme } from '@/hooks/use-theme';
import type { Slot } from '@/types/content';
import type { SlotSetting } from '@/types/notifications';

const SLOT_LABELS: Record<Slot, string> = {
  morning: 'Morning message',
  night: 'Night message',
};

/** The notification part of the Settings tab. */
export function NotificationSettingsSection() {
  const { settings, access, changeSlot, allowNotifications } =
    useNotificationSettings();
  if (!settings) return null;

  const isAnyOn = settings.morning.enabled || settings.night.enabled;

  return (
    <View style={styles.section}>
      <AppText variant="heading">Notifications</AppText>

      {isAnyOn && access !== 'allowed' && (
        <Card accessibilityLiveRegion="polite">
          <AppText>
            Your phone is not allowing notifications from this app, so none will
            arrive.
          </AppText>
          <Button
            label={
              access === 'blocked' ? 'Open phone settings' : 'Allow notifications'
            }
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
        {Platform.OS === 'android' &&
          'To save battery, your phone may deliver a message up to an hour late. '}
        Open the app at least once every four weeks to keep messages coming.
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
  const label = SLOT_LABELS[slot];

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
        label="Time"
        accessibilityLabel={`${label} time`}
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
