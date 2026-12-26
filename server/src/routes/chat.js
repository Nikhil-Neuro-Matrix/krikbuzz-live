import { Router } from "express";
import db from "../config/database.js";
import { authenticate } from "../middleware/auth.js";
import { moderateMessage } from "../services/ai.js";
import { broadcast } from "../services/hub.js";
const router = Router(), times = new Map();
router.get("/:id/chat", authenticate, (req, res) => res.json({ messages: db.prepare("SELECT c.id,u.name,c.text FROM chat c JOIN users u ON u.id=c.user_id WHERE c.match_id=? ORDER BY c.id DESC LIMIT 100").all(req.params.id).reverse() }));
router.post("/:id/chat", authenticate, async (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 500) return res.status(400).json({ error: "Message must contain 1-500 characters" });
  const recent = (times.get(req.user.id) || []).filter(t => Date.now() - t < 10000);
  if (recent.length >= 5) return res.status(429).json({ error: "Maximum 5 messages per 10 seconds" });
  times.set(req.user.id, [...recent, Date.now()]);
  try {
    if (await moderateMessage(text) === "BLOCK") return res.status(422).json({ error: "Message blocked by moderation" });
    const r = db.prepare("INSERT INTO chat(user_id,match_id,text) VALUES(?,?,?)").run(req.user.id, req.params.id, text);
    const message = { id: Number(r.lastInsertRowid), name: req.user.name, text };
    broadcast(req.params.id, { type: "chat", ...message, id: message.id });
    res.status(201).json({ message });
  } catch (e) {
    console.error(e.message);
    res.status(503).json({ error: "Chat moderation unavailable" });
  }
});
export default router;
