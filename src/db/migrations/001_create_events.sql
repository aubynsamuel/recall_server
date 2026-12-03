CREATE TABLE IF NOT EXISTS events (
    user_id TEXT NOT NULL,
    event_id TEXT NOT NULL,
    content TEXT NOT NULL,
    timestamp BIGINT NOT NULL,
    created_at BIGINT NOT NULL,
    tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    edited_at BIGINT,
    CONSTRAINT events_user_event_unique UNIQUE (user_id, event_id)
);

CREATE INDEX IF NOT EXISTS events_user_timestamp_idx
    ON events (user_id, timestamp DESC);
