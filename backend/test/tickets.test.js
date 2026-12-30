import test from "node:test";
import assert from "node:assert/strict";
import { startApi } from "./helper.js";

test("create a ticket and comment on it", async () => {
  const { server, call } = await startApi();
  const account = { name: "Test User", email: "t@example.com", password: "password123" };
  const { token } = await (await call("/auth/register", account)).json();
  assert.equal((await call("/tickets")).status, 401);
  const created = await call("/tickets", { title: "Printer issue", description: "The printer is not working." }, token);
  assert.equal(created.status, 201);
  const { id } = await created.json();
  const commented = await call(`/tickets/${id}/comments`, { text: "Any update?" }, token);
  assert.equal((await commented.json()).comments.length, 1);
  server.close();
});
