import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Spacing } from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from '@/hooks/use-theme';
import type { TimeOfDay } from '@/types/notifications';

type TimeRowProps = {
  label: string;
  /** Read aloud by screen readers, where "Time" alone would be unclear. */
  accessibilityLabel: string;
  time: TimeOfDay;
  onChange: (time: TimeOfDay) => void;
};

/** Shows a time and lets someone change it with the phone's own time picker. */
export function TimeRow({
  label,
  accessibilityLabel,
  time,
  onChange,
}: TimeRowProps) {
  const { colors, scheme } = useTheme();
  const { locale, uses24HourClock } = useLanguage();
  const value = toDate(time);
  const save = (_event: unknown, chosen: Date) => onChange(toTimeOfDay(chosen));

  if (Platform.OS === 'ios') {
    return (
      <View style={styles.row}>
        <AppText style={styles.label}>{label}</AppText>
        <DateTimePicker
          mode="time"
          display="compact"
          value={value}
          onValueChange={save}
          accentColor={colors.accent}
          themeVariant={scheme}
          accessibilityLabel={accessibilityLabel}
        />
      </View>
    );
  }

  const timeText = value.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: !uses24HourClock,
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}, ${timeText}`}
      onPress={() =>
        DateTimePickerAndroid.open({
          mode: 'time',
          value,
          is24Hour: uses24HourClock,
          onValueChange: save,
        })
      }
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <AppText style={styles.label}>{label}</AppText>
      <AppText tone="accent" style={styles.time}>
        {timeText}
      </AppText>
    </Pressable>
  );
}

function toDate(time: TimeOfDay): Date {
  const [hours, minutes] = time.split(':').map(Number);
  // Any date works, but clocks never change on this one.
  return new Date(2026, 0, 1, hours, minutes);
}

function toTimeOfDay(date: Date): TimeOfDay {
  return [date.getHours(), date.getMinutes()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    gap: Spacing.md,
  },
  label: {
    flex: 1,
  },
  time: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
});
