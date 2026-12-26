import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
const db = new Database(process.env.DB_PATH || "krikbuzz2.db");
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'fan');
CREATE TABLE IF NOT EXISTS matches(id TEXT PRIMARY KEY, name TEXT NOT NULL, status TEXT DEFAULT 'live');
CREATE TABLE IF NOT EXISTS balls(seq INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT NOT NULL, cycle INTEGER NOT NULL, innings INTEGER NOT NULL, over_number INTEGER NOT NULL, ball_number INTEGER NOT NULL, runs INTEGER NOT NULL, wickets INTEGER NOT NULL, extra_type TEXT, legal INTEGER NOT NULL, batter TEXT, non_striker TEXT, bowler TEXT, commentary TEXT DEFAULT '');
CREATE INDEX IF NOT EXISTS balls_game ON balls(match_id, cycle, innings);
CREATE TABLE IF NOT EXISTS predictions(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, match_id TEXT NOT NULL, cycle INTEGER NOT NULL, innings INTEGER NOT NULL, over_number INTEGER NOT NULL, bucket TEXT NOT NULL, points INTEGER DEFAULT 0, scored INTEGER DEFAULT 0, UNIQUE(user_id, match_id, cycle, innings, over_number));
CREATE TABLE IF NOT EXISTS chat(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, match_id TEXT NOT NULL, text TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
`);
db.prepare("INSERT OR IGNORE INTO matches(id,name) VALUES('demo','India vs Australia')").run();
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pass } = process.env;
if (email && pass) db.prepare("INSERT OR IGNORE INTO users(name,email,password,role) VALUES('Administrator',?,?,'admin')").run(email.toLowerCase(), bcrypt.hashSync(pass, 12));

export const lastBall = m => db.prepare("SELECT * FROM balls WHERE match_id=? ORDER BY seq DESC LIMIT 1").get(m);
export const done = s => s.legalBalls >= 120 || s.wickets >= 10;
export function summary(matchId, innings, cycle) {
  const last = lastBall(matchId);
  const inn = innings || last?.innings || 1, cyc = cycle || last?.cycle || 1;
  const r = db.prepare("SELECT COALESCE(SUM(runs),0) runs, COALESCE(SUM(wickets),0) wickets, COALESCE(SUM(legal),0) legalBalls, COALESCE(MAX(over_number)+1,0) nextOver FROM balls WHERE match_id=? AND cycle=? AND innings=?").get(matchId, cyc, inn);
  return { matchId, cycle: cyc, innings: inn, ...r, overs: `${Math.floor(r.legalBalls / 6)}.${r.legalBalls % 6}`, runRate: r.legalBalls ? Number((r.runs * 6 / r.legalBalls).toFixed(2)) : 0 };
}
// the over fans can still predict
export function nextWindow(m) {
  const s = summary(m);
  if (!done(s)) return { cycle: s.cycle, innings: s.innings, over: s.nextOver };
  return s.innings === 1 ? { cycle: s.cycle, innings: 2, over: 0 } : { cycle: s.cycle + 1, innings: 1, over: 0 };
}
export default db;
