import { WebSocketServer } from "ws";
import db from "../config/database.js";
let wss;
export function broadcast(matchId, message) {
  const data = JSON.stringify(message);
  wss?.clients.forEach(c => c.matchId === matchId && c.readyState === 1 && c.send(data));
}
export function createHub(server) {
  wss = new WebSocketServer({ server, path: "/ws", maxPayload: 1024 });
  wss.on("connection", (ws, req) => {
    const q = new URL(req.url, "http://x").searchParams;
    const matchId = q.get("matchId"), since = Number(q.get("since") || 0);
    ws.on("error", () => {});
    if (!db.prepare("SELECT 1 FROM matches WHERE id=?").get(matchId) || !Number.isSafeInteger(since) || since < 0) return ws.close(1008);
    // replay is synchronous, so no live ball can slip in between
    for (const b of db.prepare("SELECT * FROM balls WHERE match_id=? AND seq>? ORDER BY seq").all(matchId, since)) ws.send(JSON.stringify({ type: "ball", ...b }));
    ws.matchId = matchId;
    ws.alive = true;
    ws.on("pong", () => { ws.alive = true; });
  });
  setInterval(() => wss.clients.forEach(c => { if (!c.alive) return c.terminate(); c.alive = false; c.ping(); }), 30000).unref();
}
