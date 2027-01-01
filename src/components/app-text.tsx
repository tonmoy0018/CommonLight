import { Text, type TextProps } from 'react-native';

import { Typography, type TypographyVariant } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { PanelColors } from '@/types/theme';

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  tone?: 'text' | 'textSecondary' | 'accent';
  /** For text on a panel with its own colours, such as the night card. */
  panel?: PanelColors;
};

/** All text in the app, so sizes and colours stay consistent. */
export function AppText({
  variant = 'body',
  tone = 'text',
  panel,
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const isHeading = variant === 'title' || variant === 'heading';

  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[Typography[variant], { color: (panel ?? colors)[tone] }, style]}
      {...rest}
    />
  );
}
