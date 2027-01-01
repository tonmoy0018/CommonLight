export type ColorScheme = 'light' | 'dark';

/** The colours used for a panel and everything inside it. */
export type PanelColors = {
  surface: string;
  text: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  border: string;
};

export type ThemeColors = PanelColors & {
  background: string;
  /** Morning and night each have their own colours, so they are easy to tell apart. */
  morning: PanelColors;
  night: PanelColors;
};
