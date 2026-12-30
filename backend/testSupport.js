import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export async function startApi() {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "helpdesk-"));
  process.env.DATA_DIR = dataDir;
  process.env.JWT_SECRET = "test-secret-that-is-longer-than-32-characters";
  const { app } = await import("./app.js");
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  const call = (url, body, token, method = body ? "POST" : "GET", workspaceId = "support") => fetch(base + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Workspace-Id": workspaceId,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const close = async () => {
    await new Promise(resolve => {
      server.close(resolve);
      if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    });
    await fs.rm(dataDir, { recursive: true, force: true });
  };
  return { call, close, dataDir };
}
