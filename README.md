# Recall Events API

Small Express API for uploading and reading a user's event backup. The Android app currently uses only the upload route.

## Requirements

- Node.js 22.9 or newer
- PostgreSQL

## Run locally

1. Create a PostgreSQL database and apply `src/db/migrations/001_create_events.sql` (for example, with `psql "$DATABASE_URL" -f src/db/migrations/001_create_events.sql`).
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `API_KEY`, and optionally `PORT`.
3. Install dependencies with `npm install` and start with `npm start` (or `npm run dev` while developing).

The process reads `.env` in local development and environment variables in deployment. Do not commit credentials.

## API

Both routes require `X-API-Key` and are limited to 120 requests per minute per client IP on each server instance.

- `POST /api/events` accepts `{ "userId": "...", "events": [{ "id", "content", "timestamp", "createdAt", "tags", "editedAt" }] }`, upserts 1–100 events in one transaction, and responds with `{ "accepted": 1 }`.
- `GET /api/events/:userId` returns `{ "userId": "...", "events": [...] }` for that ID. The Android client does not call this route yet.

Events are unique per `(user_id, event_id)`. Local deletions are not sent by this version and therefore do not remove remote rows.

## Event viewer

Open the server's root URL (for example, `http://localhost:3000/`) to enter a user ID and view its backed-up events. The ID is submitted in the form body, not added to the URL. Anyone who knows a user ID can view that user's events, so keep it private. The viewer does not expose the API key.

## Deployment and security

Deploy behind HTTPS and use a PostgreSQL connection string with TLS. Use a high-entropy API key and keep database credentials on the server. The key embedded in an Android build can be extracted, so it is only a basic shared request gate, not proof of a genuine app. Treat the user ID as sensitive because it grants access to that user's remote events. Neither value nor event contents should be logged. The built-in in-memory rate limit is per instance and resets on restart; retain infrastructure-level rate limiting for a multi-instance public deployment.
