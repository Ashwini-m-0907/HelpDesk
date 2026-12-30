import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { readStore, writeStore, withLock } from "../utils/store.js";
import { authenticate } from "../middleware/auth.js";
import { requireJsonBody } from "../middleware/require-json-body.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = ({ id, name, email, role, createdAt }) => ({ id, name, email, role, createdAt });

function createToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
  );
}

router.post("/register", requireJsonBody, async (req, res, next) => {
  try {
    await withLock(async () => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (name.length < 2 || name.length > 80 || !emailPattern.test(email) || password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Enter a valid name, email, and password (8–128 characters)." });
    }
    const users = await readStore("users.json");
    if (users.some(user => user.email === email)) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const user = {
      id: randomUUID(), name, email,
      password: await bcrypt.hash(password, 12),
      role: "user", createdAt: new Date().toISOString(),
    };
    users.push(user);
    await writeStore("users.json", users);
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
    });
  } catch (error) { return next(error); }
});

router.post("/login", requireJsonBody, async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!emailPattern.test(email) || !password) return res.status(400).json({ message: "Enter your email and password." });
    const users = await readStore("users.json");
    const user = users.find(item => item.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) { return next(error); }
});

router.get("/me", authenticate, async (req, res, next) => {
  try {
    const users = await readStore("users.json");
    const user = users.find(item => item.id === req.user.id);
    if (!user) return res.status(404).json({ message: "Account not found." });
    return res.json({ user: publicUser(user) });
  } catch (error) { return next(error); }
});

export default router;
