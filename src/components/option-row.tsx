import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type OptionRowProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** One choice in a list where only one can be selected. */
export function OptionRow({ label, selected, onPress }: OptionRowProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        selected && { backgroundColor: colors.accentSoft },
        pressed && styles.pressed,
      ]}
    >
      <AppText style={styles.label} tone={selected ? 'accent' : 'text'}>
        {label}
      </AppText>
      <View style={styles.icon}>
        {selected && <Icon name="check" color={colors.accent} size={20} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  label: {
    flex: 1,
  },
  icon: {
    width: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
