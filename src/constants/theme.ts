import type { TextStyle } from 'react-native';

import type { ColorScheme, ThemeColors } from '@/types/theme';

export const Colors: Record<ColorScheme, ThemeColors> = {
  light: {
    background: '#F5F6F5',
    surface: '#FFFFFF',
    text: '#1F2624',
    textSecondary: '#5C6663',
    accent: '#3F6B62',
    accentSoft: '#E3ECE9',
    border: '#E1E5E3',
  },
  dark: {
    background: '#121615',
    surface: '#1B211F',
    text: '#E9EEEC',
    textSecondary: '#9DA8A4',
    accent: '#8FC1B5',
    accentSoft: '#22302C',
    border: '#2A322F',
  },
};

/** Standard gaps, in density-independent pixels. */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
} as const;

export const Radius = {
  md: 12,
  lg: 20,
} as const;

/** Keeps lines of text comfortable to read on tablets. */
export const MAX_CONTENT_WIDTH = 640;

export const Typography = {
  title: { fontSize: 32, lineHeight: 40, fontWeight: '600' },
  heading: { fontSize: 19, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof Typography;
