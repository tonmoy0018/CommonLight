import { Text, type TextProps } from 'react-native';

import { Typography, type TypographyVariant } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  tone?: 'text' | 'textSecondary' | 'accent';
};

/** All text in the app, so sizes and colours stay consistent. */
export function AppText({
  variant = 'body',
  tone = 'text',
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const isHeading = variant === 'title' || variant === 'heading';

  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[Typography[variant], { color: colors[tone] }, style]}
      {...rest}
    />
  );
}
