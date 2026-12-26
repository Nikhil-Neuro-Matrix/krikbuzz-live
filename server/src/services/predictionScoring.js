import db from "../config/database.js";
const buckets = ["0-5", "6-10", "11+"];
export function scoreCompletedOver(match, cycle, innings, over) {
  const { runs } = db.prepare("SELECT SUM(runs) runs FROM balls WHERE match_id=? AND cycle=? AND innings=? AND over_number=?").get(match, cycle, innings, over);
  const actual = runs <= 5 ? 0 : runs <= 10 ? 1 : 2;
  const rows = db.prepare("SELECT id,bucket FROM predictions WHERE match_id=? AND cycle=? AND innings=? AND over_number=? AND scored=0").all(match, cycle, innings, over);
  const update = db.prepare("UPDATE predictions SET points=?, scored=1 WHERE id=?");
  db.transaction(() => rows.forEach(p => update.run([10, 3, 0][Math.abs(actual - buckets.indexOf(p.bucket))], p.id)))();
}
