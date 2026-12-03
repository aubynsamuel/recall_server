import { createApp } from "./app.js";
import { readConfig } from "./config.js";
import { createPool } from "./db/pool.js";

let config;

try {
  config = readConfig();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const pool = createPool(config.databaseUrl);

const server = createApp({ pool, apiKey: config.apiKey }).listen(
  config.port,
  () => {
    console.info(`Recall events API listening on port ${config.port}`);
  }
);

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);

process.on("SIGTERM", shutdown);
