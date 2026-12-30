import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export async function startApi() {
  process.env.DATA_DIR = await fs.mkdtemp(path.join(os.tmpdir(), "helpdesk-"));
  process.env.JWT_SECRET = "test-secret-that-is-longer-than-32-characters";
  const { app } = await import("../app.js");
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  const call = (url, body, token) => fetch(base + url, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { server, call };
}
