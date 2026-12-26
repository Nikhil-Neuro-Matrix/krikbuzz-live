import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/database.js";
const router = Router();
const send = (res, code, { id, name, email, role }) => {
  const user = { id, name, email, role };
  res.status(code).json({ user, token: jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" }) });
};
router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (![name, email, password].every(v => typeof v === "string") || name.trim().length < 2 || !email.includes("@") || password.length < 8)
      return res.status(400).json({ error: "Valid name, email and 8-character password required" });
    const user = { name: name.trim(), email: email.trim().toLowerCase(), role: "fan" };
    const hash = await bcrypt.hash(password, 12);
    const r = db.prepare("INSERT OR IGNORE INTO users(name,email,password) VALUES(?,?,?)").run(user.name, user.email, hash);
    if (!r.changes) return res.status(409).json({ error: "Email already registered" });
    send(res, 201, { ...user, id: Number(r.lastInsertRowid) });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email=?").get(String(email || "").trim().toLowerCase());
    if (!user || !(await bcrypt.compare(String(password || ""), user.password))) return res.status(401).json({ error: "Invalid email or password" });
    send(res, 200, user);
  } catch (e) { next(e); }
});
export default router;
