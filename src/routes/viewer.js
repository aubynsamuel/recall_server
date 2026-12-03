import { Router } from "express";
import { getEventsForUser } from "../events/eventStore.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { renderEventViewer } from "../views/eventViewer.js";

export function createViewerRouter({ pool }) {
  const router = Router();
  router.use(rateLimit());

  const render = (res, options, status = 200) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Robots-Tag", "noindex, nofollow");
    return res.status(status).type("html").send(renderEventViewer(options));
  };

  router.get("/", (_req, res) => render(res, {}));

  router.post("/viewer", async (req, res) => {
    const userId =
      typeof req.body?.userId === "string" ? req.body.userId.trim() : "";
    if (!userId || userId.length > 200)
      return render(
        res,
        { userId, message: "Enter a valid user ID (1–200 characters)." },
        400
      );

    try {
      const events = await getEventsForUser(pool, userId);
      return render(res, { userId, events });
    } catch {
      return render(
        res,
        {
          message: "We couldn't load events right now. Please try again later.",
        },
        500
      );
    }
  });

  return router;
}
