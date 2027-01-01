import type { SQLiteDatabase } from 'expo-sqlite';

import type { Message, NewMessage, Religion, Slot } from '@/types/content';

type MessageRow = Omit<Message, 'isFavourite'> & { isFavourite: number };

const SELECT_MESSAGE = `
  SELECT
    m.id,
    m.religion_id AS religionId,
    r.name AS religionName,
    m.concept,
    m.short_message AS shortMessage,
    m.full_text AS fullText,
    m.text_kind AS textKind,
    m.source_reference AS sourceReference,
    m.translation_id AS translationId,
    t.title AS translationTitle,
    t.translator AS translatorName,
    m.explanation,
    m.slot,
    m.verification_status AS verificationStatus,
    m.verification_note AS verificationNote,
    m.position,
    f.message_id IS NOT NULL AS isFavourite
  FROM messages m
  JOIN religions r ON r.id = m.religion_id
  LEFT JOIN translations t ON t.id = m.translation_id
  LEFT JOIN favourites f ON f.message_id = m.id`;

/** SQLite has no true/false type, so it returns 1 or 0. */
function toMessage(row: MessageRow): Message {
  return { ...row, isFavourite: row.isFavourite === 1 };
}

/** Adds a message, or updates the existing one with the same ID. */
export async function saveMessage(
  db: SQLiteDatabase,
  message: NewMessage,
): Promise<void> {
  await db.runAsync(
    `INSERT INTO messages (
       id, religion_id, concept, short_message, full_text, text_kind,
       source_reference, translation_id, explanation, slot,
       verification_status, verification_note, position
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       religion_id = excluded.religion_id,
       concept = excluded.concept,
       short_message = excluded.short_message,
       full_text = excluded.full_text,
       text_kind = excluded.text_kind,
       source_reference = excluded.source_reference,
       translation_id = excluded.translation_id,
       explanation = excluded.explanation,
       slot = excluded.slot,
       verification_status = excluded.verification_status,
       verification_note = excluded.verification_note,
       position = excluded.position`,
    [
      message.id,
      message.religionId,
      message.concept,
      message.shortMessage,
      message.fullText,
      message.textKind,
      message.sourceReference,
      message.translationId,
      message.explanation,
      message.slot,
      message.verificationStatus,
      message.verificationNote,
      message.position,
    ],
  );
}

export async function getMessageById(
  db: SQLiteDatabase,
  id: string,
): Promise<Message | null> {
  const row = await db.getFirstAsync<MessageRow>(
    `${SELECT_MESSAGE} WHERE m.id = ?`,
    [id],
  );
  return row ? toMessage(row) : null;
}

export type MessageFilter = {
  /** Leave out for every religion. An empty list matches nothing. */
  religionIds?: string[];
  slot?: Slot;
  favouritesOnly?: boolean;
};

/** Lists messages, narrowed by any mix of religion, slot and favourites. */
export async function getMessages(
  db: SQLiteDatabase,
  { religionIds, slot, favouritesOnly = false }: MessageFilter = {},
): Promise<Message[]> {
  const conditions: string[] = [];
  const values: string[] = [];

  if (religionIds) {
    conditions.push(
      `m.religion_id IN (${religionIds.map(() => '?').join(', ')})`,
    );
    values.push(...religionIds);
  }
  if (slot) {
    conditions.push('m.slot = ?');
    values.push(slot);
  }
  if (favouritesOnly) {
    conditions.push('f.message_id IS NOT NULL');
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.getAllAsync<MessageRow>(
    `${SELECT_MESSAGE} ${where} ORDER BY r.position, m.slot, m.position`,
    values,
  );
  return rows.map(toMessage);
}

/**
 * Finds the message for a morning or night. dayNumber counts days from 0.
 * The plan picks the religion, and each religion works through its own messages
 * before starting again.
 */
export async function getMessageForDay(
  db: SQLiteDatabase,
  dayNumber: number,
  slot: Slot,
): Promise<Message | null> {
  if (!Number.isInteger(dayNumber) || dayNumber < 0) {
    throw new RangeError('dayNumber must be a whole number, 0 or above');
  }
  const week = Math.floor(dayNumber / 7);
  const dayIndex = dayNumber % 7;

  const plan = await db.getFirstAsync<{
    religionId: string;
    timesPerWeek: number;
    timesEarlierThisWeek: number;
    available: number;
  }>(
    `SELECT
       p.religion_id AS religionId,
       (SELECT COUNT(*) FROM weekly_plan w
         WHERE w.religion_id = p.religion_id AND w.slot = p.slot
       ) AS timesPerWeek,
       (SELECT COUNT(*) FROM weekly_plan w
         WHERE w.religion_id = p.religion_id AND w.slot = p.slot
           AND w.day_index < p.day_index
       ) AS timesEarlierThisWeek,
       (SELECT COUNT(*) FROM messages m
         WHERE m.religion_id = p.religion_id AND m.slot = p.slot
       ) AS available
     FROM weekly_plan p
     WHERE p.day_index = ? AND p.slot = ?`,
    [dayIndex, slot],
  );
  if (!plan || plan.available === 0) return null;

  const turn = week * plan.timesPerWeek + plan.timesEarlierThisWeek;
  const row = await db.getFirstAsync<MessageRow>(
    `${SELECT_MESSAGE}
     WHERE m.religion_id = ? AND m.slot = ?
     ORDER BY m.position, m.id
     LIMIT 1 OFFSET ?`,
    [plan.religionId, slot, turn % plan.available],
  );
  return row ? toMessage(row) : null;
}

export async function getReligions(db: SQLiteDatabase): Promise<Religion[]> {
  return db.getAllAsync<Religion>(
    'SELECT id, name FROM religions ORDER BY position',
  );
}

export async function countMessages(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM messages',
  );
  return row?.total ?? 0;
}
