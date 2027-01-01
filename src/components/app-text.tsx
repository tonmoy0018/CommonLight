import { Text, type TextProps } from 'react-native';

import {
  LINE_HEIGHT_SCALE,
  Typography,
  type TypographyVariant,
} from '@/constants/theme';
import { useLanguage } from '@/hooks/use-language';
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
  const { language } = useLanguage();
  const typography = Typography[variant];
  const isHeading = variant === 'title' || variant === 'heading';

  return (
    <Text
      accessibilityRole={isHeading ? 'header' : undefined}
      style={[
        typography,
        {
          color: (panel ?? colors)[tone],
          lineHeight: typography.lineHeight * LINE_HEIGHT_SCALE[language],
        },
        style,
      ]}
      {...rest}
    />
  );
}
