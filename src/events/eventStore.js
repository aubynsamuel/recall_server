export async function upsertEvents(pool, userId, events) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const event of events) {
      await client.query(
        `INSERT INTO events (user_id, event_id, content, timestamp, created_at, tags, edited_at)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
         ON CONFLICT (user_id, event_id) DO UPDATE SET
           content = EXCLUDED.content, timestamp = EXCLUDED.timestamp,
           created_at = EXCLUDED.created_at, tags = EXCLUDED.tags, edited_at = EXCLUDED.edited_at`,
        [
          userId,
          event.id,
          event.content,
          event.timestamp,
          event.createdAt,
          JSON.stringify(event.tags),
          event.editedAt ?? null,
        ]
      );
    }
    await client.query("COMMIT");
    return events.length;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getEventsForUser(pool, userId) {
  const result = await pool.query(
    `SELECT event_id AS id, content, timestamp, created_at AS "createdAt", tags, edited_at AS "editedAt"
     FROM events WHERE user_id = $1 ORDER BY timestamp DESC`,
    [userId]
  );
  return result.rows.map((row) => ({
    ...row,
    timestamp: Number(row.timestamp),
    createdAt: Number(row.createdAt),
    editedAt: row.editedAt === null ? null : Number(row.editedAt),
  }));
}
