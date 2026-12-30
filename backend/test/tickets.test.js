import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { startApi } from "../testSupport.js";

test("ticket ownership, comments, and administrator workflows", async () => {
  const { call, close, dataDir } = await startApi();
  const owner = { name: "Ticket Owner", email: "owner@example.com", password: "password123" };
  const other = { name: "Other User", email: "other@example.com", password: "password123" };
  const admin = { name: "Support Admin", email: "admin@example.com", password: "password123" };
  try {
    assert.equal((await call("/tickets")).status, 401);
    const ownerLogin = await call("/auth/register", owner);
    const ownerToken = (await ownerLogin.json()).token;
    const otherLogin = await call("/auth/register", other);
    const otherToken = (await otherLogin.json()).token;
    await call("/auth/register", admin);
    const usersPath = path.join(dataDir, "users.json");
    const users = JSON.parse(await fs.readFile(usersPath, "utf8"));
    users.find(user => user.email === admin.email).role = "admin";
    await fs.writeFile(usersPath, JSON.stringify(users, null, 2));
    const adminLogin = await call("/auth/login", admin);
    const adminToken = (await adminLogin.json()).token;

    assert.equal((await call("/tickets", { title: "Bad", description: "Short" }, ownerToken)).status, 400);
    assert.equal((await call("/tickets", undefined, ownerToken, "POST")).status, 400);
    const created = await call("/tickets", { title: "Printer issue", description: "The printer is not working." }, ownerToken);
    assert.equal(created.status, 201);
    const ticket = await created.json();
    assert.equal(ticket.workspaceId, "support");
    assert.equal((await call("/tickets", undefined, ownerToken, "GET", "hr")).status, 200);
    assert.deepEqual(await (await call("/tickets", undefined, ownerToken, "GET", "hr")).json(), []);
    assert.equal((await call("/tickets", undefined, ownerToken, "GET", "invalid")).status, 400);
    const hrCreated = await call("/tickets", {
      title: "HR onboarding request",
      description: "Please help with the new employee onboarding process.",
    }, ownerToken, "POST", "hr");
    assert.equal(hrCreated.status, 201);
    const hrTicket = await hrCreated.json();
    assert.equal(hrTicket.workspaceId, "hr");
    assert.equal((await call(`/tickets/${hrTicket.id}`, undefined, ownerToken, "GET", "support")).status, 404);
    assert.deepEqual(
      await (await call("/tickets", undefined, ownerToken, "GET", "support")).json(),
      [ticket],
    );
    assert.equal((await call("/tickets", undefined, otherToken)).status, 200);
    assert.deepEqual(await (await call("/tickets", undefined, otherToken)).json(), []);
    assert.equal((await call(`/tickets/${ticket.id}`, undefined, otherToken)).status, 403);
    assert.equal((await call(`/tickets/${ticket.id}`, { status: "Closed" }, ownerToken, "PATCH")).status, 403);

    const commented = await call(`/tickets/${ticket.id}/comments`, { text: "Any update?" }, ownerToken);
    assert.equal((await commented.json()).comments.length, 1);
    assert.equal((await call(`/tickets/${ticket.id}/comments`, undefined, ownerToken, "POST")).status, 400);
    assert.equal((await call(`/tickets/${ticket.id}/comments`, { text: " " }, ownerToken)).status, 400);

    assert.equal((await call("/tickets", undefined, adminToken)).status, 200);
    assert.deepEqual(
      await (await call("/tickets", undefined, adminToken, "GET", "hr")).json(),
      [hrTicket],
    );
    assert.equal((await call(`/tickets/${hrTicket.id}/comments`, { text: "Wrong workspace" }, ownerToken)).status, 404);
    assert.equal((await call(`/tickets/${hrTicket.id}`, { status: "Closed" }, adminToken, "PATCH")).status, 404);
    assert.equal((await call(`/tickets/${hrTicket.id}`, undefined, adminToken, "DELETE")).status, 404);
    const updated = await call(`/tickets/${ticket.id}`, { status: "In Progress", assignedTo: "Support" }, adminToken, "PATCH");
    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).assignedTo, "Support");
    assert.equal((await call(`/tickets/${ticket.id}`, undefined, adminToken, "DELETE")).status, 204);
  } finally {
    await close();
  }
});
