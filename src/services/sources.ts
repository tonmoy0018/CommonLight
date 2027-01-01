import type { SQLiteDatabase } from 'expo-sqlite';

import type { SourceGroup } from '@/types/sources';

type SourceRow = SourceGroup['books'][number] & {
  religionId: string;
  religionName: string;
};

/** Lists every book that the messages quote, grouped by religion. */
export async function getSources(db: SQLiteDatabase): Promise<SourceGroup[]> {
  const rows = await db.getAllAsync<SourceRow>(
    `SELECT DISTINCT
       r.id AS religionId,
       r.name AS religionName,
       t.id,
       t.title,
       NULLIF(t.translator, '') AS translator,
       t.year
     FROM messages m
     JOIN religions r ON r.id = m.religion_id
     JOIN translations t ON t.id = m.translation_id
     ORDER BY r.position, t.title`,
  );

  const groups: SourceGroup[] = [];
  for (const { religionId, religionName, ...book } of rows) {
    let group = groups.find((item) => item.religionId === religionId);
    if (!group) {
      group = { religionId, religionName, books: [] };
      groups.push(group);
    }
    group.books.push(book);
  }
  return groups;
}
