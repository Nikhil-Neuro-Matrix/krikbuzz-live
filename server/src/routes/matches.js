import { Router } from "express";
import db, { summary, nextWindow, lastBall } from "../config/database.js";
import { authenticate, adminOnly } from "../middleware/auth.js";
import { restartMatch } from "../services/simulator.js";
const router = Router();
router.get("/", (req, res) => res.json({ matches: db.prepare("SELECT * FROM matches").all().map(m => ({ ...m, lastSeq: lastBall(m.id)?.seq || 0 })) }));
router.get("/:id/balls", (req, res) => {
  const since = Number(req.query.since ?? 0);
  if (!Number.isSafeInteger(since) || since < 0) return res.status(400).json({ error: "Invalid sequence number" });
  res.json({ balls: db.prepare("SELECT * FROM balls WHERE match_id=? AND seq>? ORDER BY seq").all(req.params.id, since) });
});
router.get("/:id/score", (req, res) => res.json({ ...summary(req.params.id, Number(req.query.innings) || 0), window: nextWindow(req.params.id) }));
router.post("/:id/simulate", authenticate, adminOnly, (req, res) => {
  restartMatch();
  res.json({ message: "New match starts with the next ball" });
});
export default router;
