import type { Translation } from '@/types/content';

/** The books that one religion or tradition is quoted from. */
export type SourceGroup = {
  religionId: string;
  religionName: string;
  books: Pick<Translation, 'id' | 'title' | 'translator' | 'year'>[];
};
