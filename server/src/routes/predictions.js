import { Router } from "express";
import db, { nextWindow } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";
const router = Router();
router.post("/:id/predictions", authenticate, (req, res) => {
  const { innings, over, bucket } = req.body;
  if (![1, 2].includes(innings) || !Number.isInteger(over) || over < 0 || over > 19 || !["0-5", "6-10", "11+"].includes(bucket))
    return res.status(400).json({ error: "Invalid prediction" });
  if (!db.prepare("SELECT 1 FROM matches WHERE id=?").get(req.params.id)) return res.status(404).json({ error: "Match not found" });
  const now = nextWindow(req.params.id);
  if (now.innings !== innings || now.over !== over) return res.status(409).json({ error: "Prediction window is closed" });
  const r = db.prepare("INSERT OR IGNORE INTO predictions(user_id,match_id,cycle,innings,over_number,bucket) VALUES(?,?,?,?,?,?)").run(req.user.id, req.params.id, now.cycle, innings, over, bucket);
  if (!r.changes) return res.status(409).json({ error: "One prediction per over allowed" });
  res.status(201).json({ message: `Prediction saved for over ${over + 1}` });
});
router.get("/:id/leaderboard", (req, res) => res.json({ leaderboard: db.prepare("SELECT u.id,u.name,SUM(p.points) points FROM predictions p JOIN users u ON u.id=p.user_id WHERE p.match_id=? GROUP BY u.id ORDER BY points DESC").all(req.params.id) }));
export default router;
