import db, { summary, lastBall, done } from "../config/database.js";
import { generateCommentary, plainLine, inningsSummary } from "./ai.js";
import { scoreCompletedOver } from "./predictionScoring.js";
import { broadcast } from "./hub.js";
// fictional players, so no real person gets invented statistics
const teams = [1, 2].map(t => "Arjun Kabir Rohan Dev Ishan Veer Neel Yash Om Tej Jay".split(" ").map(n => `${n} ${t === 1 ? "Patil" : "Smith"}`));
const outcomes = [[0,0],[0,0],[1,0],[1,0],[1,0],[2,0],[3,0],[4,0],[6,0],[0,1],[1,0,"wide"],[1,0,"no-ball"]];
let restart = false;
export const restartMatch = () => { restart = true; };
export function tick() {
  const last = lastBall("demo");
  let s = summary("demo"), { cycle, innings } = s;
  if (restart) { cycle += last ? 1 : 0; innings = 1; restart = false; }
  else if (done(s)) { cycle += innings === 2 ? 1 : 0; innings = 3 - innings; }
  s = summary("demo", innings, cycle);
  const prev = last && last.cycle === cycle && last.innings === innings ? last : null;
  const bat = teams[innings - 1];
  let [batter, non_striker] = prev ? [prev.batter, prev.non_striker] : bat;
  if (prev?.wickets) batter = bat[s.wickets + 1];
  else if (prev && !prev.extra_type && prev.runs % 2) [batter, non_striker] = [non_striker, batter];
  if (prev?.legal && prev.ball_number === 6) [batter, non_striker] = [non_striker, batter];
  const over_number = Math.floor(s.legalBalls / 6);
  const [runs, wickets, extra_type = null] = outcomes[Math.floor(Math.random() * outcomes.length)];
  const ball = { match_id: "demo", cycle, innings, over_number, ball_number: s.legalBalls % 6 + 1, runs, wickets, extra_type, legal: extra_type ? 0 : 1, batter, non_striker, bowler: teams[2 - innings][6 + over_number % 5] };
  ball.commentary = plainLine(ball);
  ball.seq = Number(db.prepare("INSERT INTO balls(match_id,cycle,innings,over_number,ball_number,runs,wickets,extra_type,legal,batter,non_striker,bowler,commentary) VALUES(@match_id,@cycle,@innings,@over_number,@ball_number,@runs,@wickets,@extra_type,@legal,@batter,@non_striker,@bowler,@commentary)").run(ball).lastInsertRowid);
  const after = summary("demo", innings, cycle);
  broadcast("demo", { type: "ball", ...ball });
  if ((ball.legal && ball.ball_number === 6) || done(after)) scoreCompletedOver("demo", cycle, innings, over_number);
  if (done(after)) inningsSummary("demo", cycle, innings).then(data => broadcast("demo", { type: "summary", ...data })).catch(e => console.error(e.message));
  generateCommentary(ball).then(commentary => {
    if (commentary === ball.commentary) return;
    db.prepare("UPDATE balls SET commentary=? WHERE seq=?").run(commentary, ball.seq);
    broadcast("demo", { type: "commentary", seq: ball.seq, commentary });
  }).catch(e => console.error(e.message));
}
export const createSimulator = () => { tick(); return setInterval(tick, Number(process.env.BALL_MS) || 2500); };
