export const LANGUAGES = ['en', 'bn'] as const;

export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_PREFERENCES = ['system', ...LANGUAGES] as const;

/** "system" follows the phone's own language. */
export type LanguagePreference = (typeof LANGUAGE_PREFERENCES)[number];
