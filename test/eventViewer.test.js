import test from "node:test";
import assert from "node:assert/strict";
import { renderEventViewer } from "../src/views/eventViewer.js";

test("renders the initial labeled user ID form", () => {
  const html = renderEventViewer();
  assert.match(html, /<form[^>]+action="\/viewer"[^>]+method="post"/);
  assert.match(html, /<label[^>]+for="userId"/);
  assert.match(html, /name="userId"/);
});

test("renders an empty state and validation messages", () => {
  assert.match(
    renderEventViewer({ userId: "abc", events: [] }),
    /No events found/
  );
  assert.match(
    renderEventViewer({ message: "Enter a user ID" }),
    /Enter a user ID/
  );
});

test("renders event content, timestamp, and tags", () => {
  const html = renderEventViewer({
    userId: "person-1",
    events: [
      {
        content: "Dentist",
        timestamp: 1_735_689_600_000,
        tags: ["health", "home"],
      },
    ],
  });
  assert.match(html, /Dentist/);
  assert.match(html, /health/);
  assert.match(html, /home/);
  assert.match(html, /<time/);
});

test("escapes HTML in IDs, event content, and tags", () => {
  const html = renderEventViewer({
    userId: `" onfocus="alert(1)&<script>`,
    events: [
      {
        content: `<script>alert("x")</script> & "quoted"`,
        timestamp: 1,
        tags: [`<img src=x onerror="x">`, `a&b`],
      },
    ],
  });
  assert.doesNotMatch(html, /<script>|<img src=x/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /&quot; onfocus=&quot;alert\(1\)&amp;&lt;script&gt;/);
  assert.match(html, /a&amp;b/);
});
