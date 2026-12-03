import pg from "pg";

export function createPool(databaseUrl) {
  const url = new URL(databaseUrl);
  const useTls = url.hostname !== "localhost" && url.hostname !== "127.0.0.1";
  return new pg.Pool({
    connectionString: databaseUrl,
    ssl: useTls ? { rejectUnauthorized: true } : undefined,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}
