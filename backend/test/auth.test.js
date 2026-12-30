import test from "node:test";
import assert from "node:assert/strict";
import { startApi } from "./helper.js";

test("register, then login", async () => {
  const { server, call } = await startApi();
  const account = { name: "Test User", email: "t@example.com", password: "password123" };
  assert.equal((await call("/auth/register", account)).status, 201);
  assert.equal((await call("/auth/register", account)).status, 409);
  assert.equal((await call("/auth/login", account)).status, 200);
  server.close();
});
