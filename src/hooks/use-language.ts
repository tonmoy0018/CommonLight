import { useContext } from 'react';

import { LanguageContext } from '@/providers/language-provider';

/** Gives a component the words to show and the language setting. */
export function useLanguage() {
  const language = useContext(LanguageContext);
  if (!language) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return language;
}
