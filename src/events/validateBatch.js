const isInteger = (value) => Number.isSafeInteger(value);

export function validateBatch(body) {
  if (!body || typeof body !== "object" || Array.isArray(body))
    return "Body must be an object";

  if (
    typeof body.userId !== "string" ||
    body.userId.trim().length === 0 ||
    body.userId.length > 200
  ) {
    return "userId must be a non-empty string of at most 200 characters";
  }

  if (
    !Array.isArray(body.events) ||
    body.events.length < 1 ||
    body.events.length > 100
  ) {
    return "events must contain between 1 and 100 entries";
  }

  for (const event of body.events) {
    if (!event || typeof event !== "object" || Array.isArray(event))
      return "Each event must be an object";

    if (
      typeof event.id !== "string" ||
      event.id.trim().length === 0 ||
      event.id.length > 200
    )
      return "Each event requires a valid id";

    if (
      typeof event.content !== "string" ||
      event.content.length < 1 ||
      event.content.length > 100_000
    )
      return "Each event requires valid content";

    if (!isInteger(event.timestamp) || !isInteger(event.createdAt))
      return "Event timestamps must be integers";

    if (
      !Array.isArray(event.tags) ||
      event.tags.length > 100 ||
      event.tags.some((tag) => typeof tag !== "string" || tag.length > 200)
    )
      return "Event tags must be an array of strings";

    if (
      event.editedAt !== null &&
      event.editedAt !== undefined &&
      !isInteger(event.editedAt)
    )
      return "editedAt must be an integer or null";
  }

  return null;
}
