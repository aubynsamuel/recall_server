import express from "express";
import { createEventsRouter } from "./routes/events.js";
import { createViewerRouter } from "./routes/viewer.js";

export function createApp({ pool, apiKey }) {
  const app = express();

  app.disable("x-powered-by");

  app.use(express.json({ limit: "256kb", strict: true }));
  app.use(express.urlencoded({ extended: false, limit: "4kb" }));

  app.use("/api", createEventsRouter({ pool, apiKey }));

  app.use("/", createViewerRouter({ pool }));

  app.get("/health", (_req, res) => res.send({ status: "alive" }));

  app.use((error, _req, res, _next) => {
    if (error?.type === "entity.too.large")
      return res.status(413).send("Request body too large");

    if (error?.type === "entity.parse.failed")
      return res.status(400).send("Invalid form submission");

    if (error instanceof SyntaxError && "body" in error)
      return res.status(400).json({ error: "Invalid JSON" });

    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
