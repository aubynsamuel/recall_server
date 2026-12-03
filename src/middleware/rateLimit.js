export function rateLimit({ windowMs = 60_000, max = 120 } = {}) {
  const requests = new Map();
  const cleanupInterval = setInterval(() => {
    const now = Date.now();

    for (const [key, entry] of requests) {
      if (entry.resetAt <= now) requests.delete(key);
    }
  }, windowMs);

  cleanupInterval.unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip ?? "unknown";
    let entry = requests.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      requests.set(key, entry);
    }

    entry.count += 1;
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader(
      "RateLimit-Remaining",
      String(Math.max(0, max - entry.count))
    );

    if (entry.count > max) {
      res.setHeader(
        "Retry-After",
        String(Math.ceil((entry.resetAt - now) / 1000))
      );

      return res.status(429).json({ error: "Too many requests" });
    }

    return next();
  };
}
