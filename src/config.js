export function readConfig(env = process.env) {
  const databaseUrl = env.DATABASE_URL;

  const apiKey = env.API_KEY;

  if (!databaseUrl) throw new Error("DATABASE_URL must be configured");

  if (!apiKey) throw new Error("API_KEY must be configured");

  const port = Number(env.PORT ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  return { databaseUrl, apiKey, port };
}
