import { Router } from "express";
import { getEventsForUser, upsertEvents } from "../events/eventStore.js";
import { validateBatch } from "../events/validateBatch.js";
import { requireApiKey } from "../middleware/requireApiKey.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function createEventsRouter({ pool, apiKey }) {
  const router = Router();
  router.use(rateLimit());
  router.use(requireApiKey(apiKey));

  router.post("/events", async (req, res, next) => {
    const error = validateBatch(req.body);
    if (error) return res.status(400).json({ error });
    try {
      const accepted = await upsertEvents(
        pool,
        req.body.userId,
        req.body.events
      );
      console.log(req.body.events.length, " saved to database");
      return res.json({ accepted });
    } catch (cause) {
      console.error("Event batch upsert failed", cause?.code ?? "unknown");
      return next(cause);
    }
  });

  router.get("/events/:userId", async (req, res, next) => {
    if (!req.params.userId || req.params.userId.length > 200)
      return res.status(400).json({ error: "Invalid userId" });
    try {
      const events = await getEventsForUser(pool, req.params.userId);
      return res.json({ userId: req.params.userId, events });
    } catch (cause) {
      console.error("Event lookup failed", cause?.code ?? "unknown");
      return next(cause);
    }
  });

  return router;
}
