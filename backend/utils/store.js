import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || path.join(here, "..", "data");
const allowedFiles = new Set(["users.json", "tickets.json"]);

function resolveDataFile(name) {
  if (!allowedFiles.has(name)) throw new Error("Unsupported data file.");
  return path.join(dataDir, name);
}

export async function readStore(name) {
  const file = resolveDataFile(name);
  try {
    const content = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) throw new Error(`${name} must contain a JSON array.`);
    return parsed;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export async function writeStore(name, value) {
  if (!Array.isArray(value)) throw new Error("Store data must be an array.");
  const file = resolveDataFile(name);
  await fs.mkdir(dataDir, { recursive: true });
  const temporaryFile = `${file}.${process.pid}.tmp`;
  await fs.writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await fs.rename(temporaryFile, file);
}

let queue = Promise.resolve();

// Run read-modify-write operations one at a time so saves never overwrite each other.
export function withLock(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}
