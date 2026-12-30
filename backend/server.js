import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import ticketRoutes from "./routes/tickets.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short. Set a random secret of at least 32 characters in backend/.env.");
  process.exit(1);
}

const app = express();
const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";
app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigin }));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "100kb" }));

// Small in-memory throttle for authentication endpoints (per server process).
const attempts = new Map();
app.use("/api/auth", (req, res, next) => {
  const key = `${req.ip}:${req.path}`;
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || now - current.startedAt > 60_000) {
    attempts.set(key, { startedAt: now, count: 1 });
    return next();
  }
  if (current.count >= 20) return res.status(429).json({ message: "Too many authentication attempts. Please wait one minute." });
  current.count += 1;
  return next();
});

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "HelpDesk API" }));
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use((_req, res) => res.status(404).json({ message: "API endpoint not found." }));
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Request body contains invalid JSON." });
  }
  console.error(error);
  return res.status(500).json({ message: "Something went wrong. Please try again." });
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => console.log(`HelpDesk API running at http://localhost:${port}`));
