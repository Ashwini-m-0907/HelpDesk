import test from "node:test";
import assert from "node:assert/strict";
import { startApi } from "../testSupport.js";

test("register, then login", async () => {
  const { call, close } = await startApi();
  const account = { name: "Test User", email: "t@example.com", password: "password123" };
  try {
    const registered = await call("/auth/register", account);
    assert.equal(registered.status, 201);
    const registration = await registered.json();
    assert.equal(registration.user.email, account.email);
    assert.equal("password" in registration.user, false);
    assert.equal((await call("/auth/register", account)).status, 409);
    assert.equal((await call("/auth/login", account)).status, 200);
    assert.equal((await call("/auth/register", { name: "A", email: "bad", password: "x" })).status, 400);
    assert.equal((await call("/auth/register", undefined, undefined, "POST")).status, 400);
    assert.equal((await call("/auth/login", undefined, undefined, "POST")).status, 400);
  } finally {
    await close();
  }
});
