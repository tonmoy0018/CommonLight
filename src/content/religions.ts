import type { Religion } from '@/types/content';

/** Every tradition in the app. "Philosophy" holds thinkers from many schools. */
export const RELIGIONS: Religion[] = [
  { id: 'hinduism', name: 'Hinduism', kind: 'religion' },
  { id: 'christianity', name: 'Christianity', kind: 'religion' },
  { id: 'buddhism', name: 'Buddhism', kind: 'religion' },
  { id: 'islam', name: 'Islam', kind: 'religion' },
  { id: 'sikhism', name: 'Sikhism', kind: 'religion' },
  { id: 'taoism', name: 'Taoism', kind: 'religion' },
  { id: 'judaism', name: 'Judaism', kind: 'religion' },
  { id: 'confucianism', name: 'Confucianism', kind: 'philosophy' },
  { id: 'philosophy', name: 'Philosophy', kind: 'philosophy' },
];
