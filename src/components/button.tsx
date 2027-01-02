import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PanelColors } from '@/types/theme';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  icon?: IconName;
  /** For a button on a panel with its own colours, such as the night card. */
  panel?: PanelColors;
};

export function Button({ label, icon, panel, ...rest }: ButtonProps) {
  const { colors } = useTheme();
  const { accent, accentSoft } = panel ?? colors;

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: accentSoft },
        (pressed || rest.disabled) && styles.pressed,
      ]}
      {...rest}
    >
      {icon && <Icon name={icon} color={accent} size={20} />}
      <AppText tone="accent" panel={panel} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  label: {
    flexShrink: 1,
    fontWeight: '600',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
