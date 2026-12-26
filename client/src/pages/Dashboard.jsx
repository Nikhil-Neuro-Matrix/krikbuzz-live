import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../services/api";
import { connectMatch } from "../services/socket";
import Navbar from "../components/Navbar";
import Scoreboard from "../components/Scoreboard";
import BallFeed from "../components/BallFeed";
import Prediction from "../components/Prediction";
import Leaderboard from "../components/Leaderboard";
import FanChat from "../components/FanChat";
import AskMatch from "../components/AskMatch";

export default function Dashboard() {
  return localStorage.getItem("token") ? <Live /> : <Navigate to="/login" />;
}
function Live() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [score, setScore] = useState({ innings: 1, runs: 0, wickets: 0, overs: "0.0", runRate: 0, nextOver: 0 });
  const [balls, setBalls] = useState([]), [messages, setMessages] = useState([]);
  const [flash, setFlash] = useState(null);
  const [connected, setConnected] = useState(false), [admin, setAdmin] = useState("");
  const [recap, setRecap] = useState(null);
  useEffect(() => {
    let lastSeq = 0, stop, gone = false, liveFrom = Infinity;
    const refresh = () => api.get("/matches/demo/score").then(r => setScore(r.data)).catch(() => {});
    const onMessage = m => {
      if (m.type === "ball") {
        lastSeq = Math.max(lastSeq, m.seq);
        setBalls(p => p.some(x => x.seq === m.seq) ? p : [...p, m].slice(-100));
        const text = m.wickets ? "WICKET!" : m.runs === 6 ? "SIX!" : m.runs === 4 ? "FOUR!" : "";
        if (text && Date.now() > liveFrom) setFlash({ text, seq: m.seq });
        refresh();
      }
      if (m.type === "commentary") setBalls(p => p.map(b => b.seq === m.seq ? { ...b, commentary: m.commentary } : b));
      if (m.type === "chat") setMessages(p => p.some(x => x.id === m.id) ? p : [...p, m].slice(-100));
      if (m.type === "summary") setRecap(m);
    };
    async function start() {
      try {
        const { data } = await api.get("/matches");
        lastSeq = Math.max(0, data.matches[0].lastSeq - 60);
      } catch { /* the socket keeps retrying */ }
      if (gone) return;
      stop = connectMatch(() => lastSeq, {
        onMessage, onClose: () => setConnected(false),
        onOpen: () => {
          setConnected(true); liveFrom = Date.now() + 1500; refresh();
          api.get("/matches/demo/chat").then(r => setMessages(r.data.messages)).catch(() => {});
        }
      });
    }
    start();
    return () => { gone = true; stop?.(); };
  }, []);
  const verify = () => api.post("/matches/demo/simulate").then(r => setAdmin(r.data.message)).catch(() => setAdmin("Failed"));
  return <main>
    {flash && <div key={flash.seq} className="flash" aria-hidden="true">{flash.text}</div>}
    <Navbar name={user.name} connected={connected} />
    <div className="max-w-6xl mx-auto p-4 grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4"><Scoreboard score={score} />{recap && <section className="card" role="status"><h2 className="font-bold">{recap.text}</h2><ul className="list-disc pl-5 text-sm mt-2">{recap.highlights.map(h => <li key={h}>{h}</li>)}</ul></section>}<BallFeed balls={balls} /><AskMatch /><FanChat messages={messages} /></div>
      <div className="space-y-4">
        <Prediction innings={score.window?.innings || 1} over={score.window?.over || 0} />
        <Leaderboard />
        {user.role === "admin" && <section className="card"><button className="btn w-full" onClick={verify}>Start new match</button><p>{admin}</p></section>}
      </div>
    </div>
  </main>;
}
