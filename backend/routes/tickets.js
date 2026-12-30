import { Router } from "express";
import { randomUUID } from "node:crypto";
import { authenticate, adminOnly } from "../middleware/auth.js";
import { readStore, writeStore, withLock } from "../utils/store.js";
import { requireJsonBody } from "../middleware/require-json-body.js";

const router = Router();
const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const PRIORITIES = ["Low", "Medium", "High"];
const CATEGORIES = ["Technical issue", "Account access", "Hardware", "Software", "General"];
const WORKSPACE_IDS = new Set(["support", "hr"]);

function selectWorkspace(req, res, next) {
  const workspaceId = req.get("X-Workspace-Id") || "support";
  if (!WORKSPACE_IDS.has(workspaceId)) {
    return res.status(400).json({ message: "Choose a valid workspace." });
  }
  req.workspaceId = workspaceId;
  return next();
}

router.use(authenticate, selectWorkspace);

function canView(ticket, user) {
  return user.role === "admin" || ticket.createdBy === user.id;
}

router.get("/", async (req, res, next) => {
  try {
    const tickets = await readStore("tickets.json");
    const visible = tickets.filter(ticket =>
      canView(ticket, req.user) && (ticket.workspaceId || "support") === req.workspaceId
    );
    const { status, priority, search } = req.query;
    const filtered = visible.filter(ticket => {
      if (status && status !== "All" && ticket.status !== status) return false;
      if (priority && ticket.priority !== priority) return false;
      if (search) {
        const text = `${ticket.title} ${ticket.description} ${ticket.requester} ${ticket.category} ${ticket.id}`.toLowerCase();
        if (!text.includes(String(search).toLowerCase())) return false;
      }
      return true;
    });
    return res.json(filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (error) { return next(error); }
});

router.post("/", requireJsonBody, async (req, res, next) => {
  try {
    await withLock(async () => {
    const { title, description, category, priority } = req.body;
    if (typeof title !== "string" || title.trim().length < 4 || title.trim().length > 100) {
      return res.status(400).json({ message: "Ticket title must be between 4 and 100 characters." });
    }
    if (typeof description !== "string" || description.trim().length < 10 || description.trim().length > 1500) {
      return res.status(400).json({ message: "Description must be between 10 and 1500 characters." });
    }
    if (category && !CATEGORIES.includes(category)) return res.status(400).json({ message: "Choose a valid ticket category." });
    if (priority && !PRIORITIES.includes(priority)) return res.status(400).json({ message: "Choose a valid ticket priority." });
    const now = new Date().toISOString();
    const ticket = {
      id: randomUUID(), title: title.trim(), description: description.trim(),
      category: category || "General", priority: priority || "Medium", status: "Open",
      workspaceId: req.workspaceId,
      createdBy: req.user.id, requester: req.user.name, assignedTo: "",
      createdAt: now, updatedAt: now,
    };
    const tickets = await readStore("tickets.json");
    tickets.push(ticket);
    await writeStore("tickets.json", tickets);
    return res.status(201).json(ticket);
    });
  } catch (error) { return next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const tickets = await readStore("tickets.json");
    const ticket = tickets.find(item =>
      item.id === req.params.id && (item.workspaceId || "support") === req.workspaceId
    );
    if (!ticket) return res.status(404).json({ message: "Ticket not found." });
    if (!canView(ticket, req.user)) return res.status(403).json({ message: "You cannot view this ticket." });
    return res.json(ticket);
  } catch (error) { return next(error); }
});

router.post("/:id/comments", requireJsonBody, async (req, res, next) => {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 500) return res.status(400).json({ message: "Comment must be between 1 and 500 characters." });
    await withLock(async () => {
      const tickets = await readStore("tickets.json");
      const ticket = tickets.find(item =>
        item.id === req.params.id && (item.workspaceId || "support") === req.workspaceId
      );
      if (!ticket) return res.status(404).json({ message: "Ticket not found." });
      if (!canView(ticket, req.user)) return res.status(403).json({ message: "You cannot view this ticket." });
      const now = new Date().toISOString();
      ticket.comments = [...(ticket.comments || []), { id: randomUUID(), author: req.user.name, role: req.user.role, text, createdAt: now }];
      ticket.updatedAt = now;
      await writeStore("tickets.json", tickets);
      return res.status(201).json(ticket);
    });
  } catch (error) { return next(error); }
});

router.patch("/:id", adminOnly, requireJsonBody, async (req, res, next) => {
  try {
    await withLock(async () => {
    const tickets = await readStore("tickets.json");
    const index = tickets.findIndex(ticket =>
      ticket.id === req.params.id && (ticket.workspaceId || "support") === req.workspaceId
    );
    if (index < 0) return res.status(404).json({ message: "Ticket not found." });
    const { status, assignedTo, priority } = req.body;
    if (status !== undefined && !STATUSES.includes(status)) return res.status(400).json({ message: "Choose a valid ticket status." });
    if (priority !== undefined && !PRIORITIES.includes(priority)) return res.status(400).json({ message: "Choose a valid ticket priority." });
    if (assignedTo !== undefined && (typeof assignedTo !== "string" || assignedTo.trim().length > 80)) {
      return res.status(400).json({ message: "Assignee must be 80 characters or fewer." });
    }
    tickets[index] = {
      ...tickets[index],
      ...(status !== undefined ? { status } : {}),
      ...(priority !== undefined ? { priority } : {}),
      ...(assignedTo !== undefined ? { assignedTo: assignedTo.trim() } : {}),
      updatedAt: new Date().toISOString(),
    };
    await writeStore("tickets.json", tickets);
    return res.json(tickets[index]);
    });
  } catch (error) { return next(error); }
});

router.delete("/:id", adminOnly, async (req, res, next) => {
  try {
    await withLock(async () => {
    const tickets = await readStore("tickets.json");
    const remaining = tickets.filter(ticket =>
      ticket.id !== req.params.id || (ticket.workspaceId || "support") !== req.workspaceId
    );
    if (remaining.length === tickets.length) return res.status(404).json({ message: "Ticket not found." });
    await writeStore("tickets.json", remaining);
    return res.status(204).end();
    });
  } catch (error) { return next(error); }
});

export default router;
