import "dotenv/config";
import crypto from "crypto";
import express from "express";
import cors from "cors";
import http from "http";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import matches from "./routes/matches.js";
import predictions from "./routes/predictions.js";
import chat from "./routes/chat.js";
import ask from "./routes/ask.js";
import { createHub } from "./services/hub.js";
import { createSimulator } from "./services/simulator.js";
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
  console.warn("JWT_SECRET is empty: using a temporary one (logins reset on restart)");
}
const app = express(), server = http.createServer(app);
const origin = ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean);
app.set("trust proxy", 1);
app.use(cors({ origin }), express.json({ limit: "20kb" }), rateLimit({ windowMs: 60000, limit: 3000 }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/matches", matches, predictions, chat, ask);
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.status ? "Invalid request" : "Server error" }));
createHub(server);
createSimulator();
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Krikbuzz server running on ${PORT}`));
