function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[character])
  );
}

function formatTimestamp(value) {
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function isoTimestamp(value) {
  const date = new Date(Number(value));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function renderEvent(event) {
  const content = escapeHtml(event.content ?? "");
  const tags = Array.isArray(event.tags) ? event.tags : [];
  const tagMarkup = tags.length
    ? `<ul class="tags" aria-label="Tags">${tags
        .map((tag) => `<li>${escapeHtml(tag)}</li>`)
        .join("")}</ul>`
    : "";
  const timestamp = formatTimestamp(event.timestamp);
  return `<article class="event"><time datetime="${escapeHtml(
    isoTimestamp(event.timestamp)
  )}">${escapeHtml(timestamp)}</time><p>${content}</p>${tagMarkup}</article>`;
}

export function renderEventViewer({
  userId = "",
  events = null,
  message = "",
} = {}) {
  const safeUserId = escapeHtml(userId);
  let result = "";
  if (message)
    result = `<p class="notice" role="status">${escapeHtml(message)}</p>`;
  else if (events !== null && events.length === 0)
    result =
      '<section class="empty"><h2>No events found</h2><p>There are no saved events for this user ID.</p></section>';
  else if (events?.length)
    result = `<section class="results"><h2>${events.length} ${
      events.length === 1 ? "event" : "events"
    }</h2>${events.map(renderEvent).join("")}</section>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Recall — Event backup viewer</title>
  <style>
    :root { color-scheme: dark; --ink:#e8e9e3; --muted:#a2a79f; --paper:#111411; --card:#191d19; --line:#2d342e; --accent:#9bc5a2; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--paper); color:var(--ink); font:16px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
    main { width:min(100% - 32px,720px); margin:0 auto; padding:clamp(36px,8vw,76px) 0; }
    header { margin-bottom:32px; }
    .eyebrow { color:var(--accent); font-size:.75rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
    h1,h2 { font-family:Georgia,"Times New Roman",serif; font-weight:500; line-height:1.15; }
    h1 { margin:8px 0 12px; font-size:clamp(2.25rem,8vw,3.4rem); letter-spacing:-.035em; }
    header p,.hint,.empty p { color:var(--muted); }
    form,.event,.empty,.notice { border:1px solid var(--line); border-radius:16px; background:var(--card); }
    form { padding:clamp(20px,5vw,30px); }
    label { display:block; margin-bottom:8px; font-weight:650; }
    input { width:100%; min-height:48px; padding:11px 13px; border:1px solid #424a42; border-radius:9px; background:#101310; color:var(--ink); font:inherit; }
    input:focus-visible,button:focus-visible { outline:3px solid #86ad8e; outline-offset:2px; }
    .hint { margin:8px 0 18px; font-size:.9rem; }
    button { min-height:46px; padding:10px 18px; border:0; border-radius:9px; background:#83ad8b; color:#111711; font:inherit; font-weight:700; cursor:pointer; }
    button:hover { background:#a0c6a6; }
    .notice,.empty { margin-top:20px; padding:20px 24px; }
    .notice { border-color:#594735; background:#282219; }
    .empty h2 { margin:0 0 8px; font-size:1.4rem; }
    .empty p { margin:0; }
    .results { margin-top:34px; }
    .results h2 { margin:0 0 14px; font-size:1.4rem; }
    .event { margin:12px 0; padding:20px 24px; overflow-wrap:anywhere; }
    time { color:var(--muted); font-size:.85rem; }
    .event p { margin:8px 0 0; white-space:pre-wrap; }
    .tags { display:flex; flex-wrap:wrap; gap:7px; margin:14px 0 0; padding:0; list-style:none; }
    .tags li { padding:3px 10px; border-radius:999px; background:#26332a; color:#b9d5bd; font-size:.82rem; }
    footer { margin-top:28px; color:var(--muted); font-size:.82rem; }
  </style>
</head>
<body>
  <main>
    <header><span class="eyebrow">Recall · personal archive</span><h1>Your saved events</h1><p>Enter the user ID used by Recall to view its backed-up events.</p></header>
    <p>Samuel Aubyn</p>
    <form action="/viewer" method="post">
      <label for="userId">User ID</label>
      <input id="userId" name="userId" type="text" value="${safeUserId}" maxlength="200" autocomplete="off" required>
      <p class="hint">Your ID is sent securely in the form and is not added to the page address.</p>
      <button type="submit">Find my events</button>
    </form>
    ${result}
    <footer>Anyone who knows this user ID can view its saved events. Keep it private.</footer>
  </main>
</body>
</html>`;
}
