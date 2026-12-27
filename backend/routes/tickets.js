import { Router } from "express";
import { authenticate, adminOnly } from "../middleware/auth.js";
import { readStore, writeStore } from "../utils/store.js";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  const tickets = await readStore("tickets.json");
  const visible = req.user.role === "admin" ? tickets : tickets.filter(t => t.createdBy === req.user.id);
  res.json(visible.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

router.post("/", async (req, res) => {
  const { title, description, category, priority } = req.body;
  if (!title?.trim() || !description?.trim()) return res.status(400).json({ message: "Title and description are required." });
  const allowed = ["Low", "Medium", "High"];
  const ticket = {
    id: crypto.randomUUID(), title: title.trim(), description: description.trim(),
    category: category || "General", priority: allowed.includes(priority) ? priority : "Medium",
    status: "Open", createdBy: req.user.id, requester: req.user.name,
    assignedTo: "", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  const tickets = await readStore("tickets.json");
  tickets.push(ticket);
  await writeStore("tickets.json", tickets);
  res.status(201).json(ticket);
});

router.patch("/:id", adminOnly, async (req, res) => {
  const tickets = await readStore("tickets.json");
  const index = tickets.findIndex(t => t.id === req.params.id);
  if (index < 0) return res.status(404).json({ message: "Ticket not found." });
  const { status, assignedTo, priority } = req.body;
  if (status && !["Open", "In Progress", "Resolved", "Closed"].includes(status)) return res.status(400).json({ message: "Invalid status." });
  if (priority && !["Low", "Medium", "High"].includes(priority)) return res.status(400).json({ message: "Invalid priority." });
  tickets[index] = { ...tickets[index], ...(status ? { status } : {}), ...(priority ? { priority } : {}), ...(assignedTo !== undefined ? { assignedTo } : {}), updatedAt: new Date().toISOString() };
  await writeStore("tickets.json", tickets);
  res.json(tickets[index]);
});

export default router;
