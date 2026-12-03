import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/app.js";

async function withServer(pool, run) {
  const server = createServer(createApp({ pool, apiKey: "test-secret" }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }
}

test("serves viewer with privacy headers and looks up only submitted user", async () => {
  const calls = [];
  const pool = {
    async query(_sql, params) {
      calls.push(params);
      return { rows: [] };
    },
  };
  await withServer(pool, async (base) => {
    const initial = await fetch(`${base}/`);
    assert.equal(initial.status, 200);
    assert.equal(initial.headers.get("cache-control"), "no-store");
    assert.match(initial.headers.get("x-robots-tag"), /noindex/);
    assert.match(await initial.text(), /<form/);

    const form = new URLSearchParams({ userId: "user /?&= id" });
    const response = await fetch(`${base}/viewer`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /No events found/);
    assert.deepEqual(calls, [["user /?&= id"]]);
  });
});

test("rejects invalid IDs before querying", async () => {
  let calls = 0;
  const pool = {
    async query() {
      calls++;
      return { rows: [] };
    },
  };
  await withServer(pool, async (base) => {
    for (const userId of ["", "x".repeat(201)]) {
      const response = await fetch(`${base}/viewer`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ userId }),
      });
      assert.equal(response.status, 400);
      assert.match(await response.text(), /valid user ID/);
    }
  });
  assert.equal(calls, 0);
});

test("returns a generic error if the database lookup fails", async () => {
  const pool = {
    async query() {
      throw new Error("secret SQL details");
    },
  };
  await withServer(pool, async (base) => {
    const response = await fetch(`${base}/viewer`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ userId: "private-id" }),
    });
    assert.equal(response.status, 500);
    const html = await response.text();
    assert.match(html, /couldn&#39;t load events/);
    assert.doesNotMatch(html, /secret SQL details|private-id/);
  });
});

test("rate limits repeated viewer requests", async () => {
  await withServer(
    {
      async query() {
        return { rows: [] };
      },
    },
    async (base) => {
      let last;
      for (let index = 0; index < 121; index++) last = await fetch(`${base}/`);
      assert.equal(last.status, 429);
      assert.ok(last.headers.has("retry-after"));
    }
  );
});
