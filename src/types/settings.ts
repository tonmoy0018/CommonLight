export const APPEARANCE_PREFERENCES = ['system', 'light', 'dark'] as const;

/** "system" follows the phone's own light or dark setting. */
export type AppearancePreference = (typeof APPEARANCE_PREFERENCES)[number];
