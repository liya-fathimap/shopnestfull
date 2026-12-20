import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../app.js";
import { requireAdmin } from "../middleware/auth.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
});

test("health endpoint returns an API status", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: { status: "ok" } });
});

test("missing resources and blocked origins return structured errors", async () => {
  const missingResponse = await fetch(`${baseUrl}/does-not-exist`);
  assert.equal(missingResponse.status, 404);
  assert.equal(typeof (await missingResponse.json()).error.message, "string");

  const corsResponse = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://not-allowed.example" },
  });
  assert.equal(corsResponse.status, 403);
  assert.equal(typeof (await corsResponse.json()).error.message, "string");
});

test("write and account-specific order routes require authentication", async () => {
  const protectedRoutes = [
    ["POST", "/api/products"],
    ["PUT", "/api/products/507f1f77bcf86cd799439011"],
    ["DELETE", "/api/products/507f1f77bcf86cd799439011"],
    ["POST", "/api/orders"],
    ["GET", "/api/orders/my"],
    ["PUT", "/api/orders/507f1f77bcf86cd799439011/status"],
  ];

  for (const [method, path] of protectedRoutes) {
    const response = await fetch(`${baseUrl}${path}`, { method });
    assert.equal(response.status, 401, `${method} ${path} should require authentication`);
  }
});

test("registration rejects an incomplete request before database access", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 400);
});

test("admin middleware denies users and allows admins", () => {
  const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  });

  const userResponse = makeResponse();
  requireAdmin({ user: { role: "user" } }, userResponse, () => {
    assert.fail("non-admin must not continue");
  });
  assert.equal(userResponse.statusCode, 403);
  assert.equal(typeof userResponse.body.error.message, "string");

  let continued = false;
  requireAdmin({ user: { role: "admin" } }, makeResponse(), () => {
    continued = true;
  });
  assert.equal(continued, true);
});
