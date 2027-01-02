import { BUDDHISM_MESSAGES } from '@/content/messages/buddhism';
import { CHRISTIANITY_MESSAGES } from '@/content/messages/christianity';
import { CONFUCIANISM_MESSAGES } from '@/content/messages/confucianism';
import { HINDUISM_MESSAGES } from '@/content/messages/hinduism';
import { ISLAM_MESSAGES } from '@/content/messages/islam';
import { JUDAISM_MESSAGES } from '@/content/messages/judaism';
import { PHILOSOPHY_MESSAGES } from '@/content/messages/philosophy';
import { SIKHISM_MESSAGES } from '@/content/messages/sikhism';
import { TAOISM_MESSAGES } from '@/content/messages/taoism';
import { SIMPLE_ENGLISH } from '@/content/simple-english';
import type { MessageContent, NewMessage } from '@/types/content';

/** Raise this by one whenever anything in the content folder changes. */
export const CONTENT_VERSION = 5;

export const MESSAGES: NewMessage[] = [
  ...prepare('hinduism', HINDUISM_MESSAGES),
  ...prepare('christianity', CHRISTIANITY_MESSAGES),
  ...prepare('buddhism', BUDDHISM_MESSAGES),
  ...prepare('islam', ISLAM_MESSAGES),
  ...prepare('sikhism', SIKHISM_MESSAGES),
  ...prepare('taoism', TAOISM_MESSAGES),
  ...prepare('judaism', JUDAISM_MESSAGES),
  ...prepare('confucianism', CONFUCIANISM_MESSAGES),
  ...prepare('philosophy', PHILOSOPHY_MESSAGES),
];

/** Adds the religion, the simple English and the order in which each message is used. */
function prepare(religionId: string, messages: MessageContent[]): NewMessage[] {
  const used = { morning: 0, night: 0 };
  return messages.map((message) => ({
    ...message,
    religionId,
    simpleText: SIMPLE_ENGLISH[message.id] ?? null,
    position: used[message.slot]++,
  }));
}

export { RELIGIONS } from '@/content/religions';
export { TRANSLATIONS } from '@/content/translations';
export { WEEKLY_PLAN } from '@/content/weekly-plan';
