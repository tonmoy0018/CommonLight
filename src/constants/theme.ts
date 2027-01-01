import type { TextStyle } from 'react-native';

import type { Language } from '@/types/language';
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
    morning: {
      surface: '#FFF4DF',
      text: '#2E2412',
      textSecondary: '#6B5A38',
      accent: '#855000',
      accentSoft: '#FBE3B5',
      border: '#F0DDB5',
    },
    night: {
      surface: '#222A4A',
      text: '#EEF0FB',
      textSecondary: '#B4BCDD',
      accent: '#C3CCFF',
      accentSoft: '#343E69',
      border: '#323C66',
    },
  },
  dark: {
    background: '#121615',
    surface: '#1B211F',
    text: '#E9EEEC',
    textSecondary: '#9DA8A4',
    accent: '#8FC1B5',
    accentSoft: '#22302C',
    border: '#2A322F',
    morning: {
      surface: '#2E2616',
      text: '#F5EDDD',
      textSecondary: '#C2B392',
      accent: '#F0C77A',
      accentSoft: '#453920',
      border: '#453920',
    },
    night: {
      surface: '#191F38',
      text: '#E8EBFA',
      textSecondary: '#A6AFD3',
      accent: '#B3BEFA',
      accentSoft: '#2A335A',
      border: '#2A335A',
    },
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

/** From this window width, the morning and night cards sit side by side. */
export const WIDE_LAYOUT_WIDTH = 720;

/** Room for two cards next to each other. */
export const MAX_WIDE_CONTENT_WIDTH = 1000;

export const Typography = {
  title: { fontSize: 32, lineHeight: 40, fontWeight: '600' },
  heading: { fontSize: 19, lineHeight: 26, fontWeight: '600' },
  quote: { fontSize: 20, lineHeight: 31, fontWeight: '400' },
  body: { fontSize: 17, lineHeight: 26, fontWeight: '400' },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
} as const satisfies Record<string, TextStyle>;

/** Bengali letters reach higher than Latin ones, and short lines cut them off. */
export const LINE_HEIGHT_SCALE: Record<Language, number> = { en: 1, bn: 1.4 };

export type TypographyVariant = keyof typeof Typography;
