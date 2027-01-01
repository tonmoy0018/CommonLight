import type { SQLiteDatabase } from 'expo-sqlite';

/** Adds or removes a favourite. Repeating the same choice changes nothing. */
export async function setFavourite(
  db: SQLiteDatabase,
  messageId: string,
  isFavourite: boolean,
): Promise<void> {
  await db.runAsync(
    isFavourite
      ? 'INSERT INTO favourites (message_id) VALUES (?) ON CONFLICT DO NOTHING'
      : 'DELETE FROM favourites WHERE message_id = ?',
    [messageId],
  );
}
