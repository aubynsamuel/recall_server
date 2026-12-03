import { timingSafeEqual } from "node:crypto";

export function requireApiKey(apiKey) {
  const expected = Buffer.from(apiKey);

  return (req, res, next) => {
    const suppliedValue = req.get("X-API-Key");
    const supplied =
      typeof suppliedValue === "string"
        ? Buffer.from(suppliedValue)
        : Buffer.alloc(0);
    const valid =
      supplied.length === expected.length &&
      timingSafeEqual(supplied, expected);

    if (!valid) return res.status(401).json({ error: "Unauthorized" });

    return next();
  };
}
