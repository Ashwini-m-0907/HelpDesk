import { readStore, writeStore } from "../utils/store.js";

const email = process.argv[2]?.trim().toLowerCase();
const users = await readStore("users.json");
const user = users.find(item => item.email === email);
if (!user) {
  console.error("Usage: npm run make-admin -- you@example.com (register that account first)");
  process.exit(1);
}
user.role = "admin";
await writeStore("users.json", users);
console.log(`${email} is now an admin. Sign out and sign in again.`);
