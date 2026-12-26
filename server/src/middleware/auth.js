import jwt from "jsonwebtoken";
export function authenticate(req, res, next) {
  try {
    req.user = jwt.verify((req.headers.authorization || "").replace(/^Bearer /, ""), process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: "Authentication required" }); }
}
export const adminOnly = (req, res, next) => req.user.role === "admin" ? next() : res.status(403).json({ error: "Admin access required" });
