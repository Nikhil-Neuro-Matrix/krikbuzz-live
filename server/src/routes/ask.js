import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";
import { askMatch } from "../services/ai.js";
const router = Router();
const limit = rateLimit({ windowMs: 60000, limit: 5, keyGenerator: req => String(req.user.id), message: { error: "Too many questions. Try again in a minute." } });
router.post("/:id/ask", authenticate, limit, async (req, res) => {
  const { question } = req.body;
  if (typeof question !== "string" || !question.trim() || question.length > 500) return res.status(400).json({ error: "Valid question required" });
  res.json({ answer: await askMatch(question, req.params.id) });
});
export default router;
