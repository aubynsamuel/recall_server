import express from "express";
import { createEventsRouter } from "./routes/events.js";

export function createApp({ pool, apiKey }) {
  const app = express();

  app.disable("x-powered-by");

  app.use(express.json({ limit: "256kb", strict: true }));

  app.use("/api", createEventsRouter({ pool, apiKey }));

  app.get("/", (req, res) => {
    console.log("Runnig");
    res.send("Working");
  });

  app.use((error, _req, res, _next) => {
    if (error?.type === "entity.too.large")
      return res.status(413).json({ error: "Request body too large" });

    if (error instanceof SyntaxError && "body" in error)
      return res.status(400).json({ error: "Invalid JSON" });

    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
