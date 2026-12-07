
import test from "node:test";
import assert from "node:assert/strict";

const BASE_URL = process.env.API_URL || "http://localhost:3000";
const FRONTEND_ORIGIN = "http://localhost:5173";

// TEST 1 — Check that Express is running
test("GET / returns a successful response", async () => {
  const response = await fetch(`${BASE_URL}/`);

  assert.equal(response.status, 200);

  const body = await response.text();

  assert.match(body, /Daytime Radio/i);
});

// TEST 2 — Public songs endpoint
test("GET /api/songs returns a JSON array", async () => {
  const response = await fetch(`${BASE_URL}/api/songs`);

  assert.equal(response.status, 200);

  const songs = await response.json();

  assert.ok(Array.isArray(songs));
});

// TEST 3 — Playlists must be protected
test("GET /api/playlists without JWT returns 401", async () => {
  const response = await fetch(`${BASE_URL}/api/playlists`);

  assert.equal(response.status, 401);
});

// TEST 4 — Reject incorrect login credentials
test("POST /api/auth/signin rejects invalid credentials", async () => {
  const response = await fetch(`${BASE_URL}/api/auth/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: "invalid-demo-user@example.com",
      password: "incorrect-password"
    })
  });

  assert.equal(response.status, 401);
});

// TEST 5 — Verify CORS for React
test("GET /api/songs allows the React frontend origin", async () => {
  const response = await fetch(`${BASE_URL}/api/songs`, {
    headers: {
      Origin: FRONTEND_ORIGIN
    }
  });

  assert.equal(response.status, 200);

  assert.equal(
    response.headers.get("access-control-allow-origin"),
    FRONTEND_ORIGIN
  );
});
