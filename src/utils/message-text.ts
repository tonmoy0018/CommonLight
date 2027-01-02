import type { AppText } from '@/i18n/en';
import type { Message } from '@/types/content';

/**
 * What to show where there is room for one version only. Our own simple English
 * is always labelled, so that nobody takes it for the published words.
 */
export function getEasyText(message: Message, text: AppText) {
  const { fullText, simpleText, sourceReference } = message;
  return simpleText === null
    ? { words: fullText, source: sourceReference }
    : {
        words: simpleText,
        source: `${text.message.simpleEnglish} · ${sourceReference}`,
      };
}
