import { useEffect, useState } from "react";
import api from "../services/api";
export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    const load = () => api.get("/matches/demo/leaderboard").then(r => setUsers(r.data.leaderboard)).catch(() => {});
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);
  return <section className="card">
    <h2 className="font-bold mb-3">Leaderboard</h2>
    {!users.length && <p className="text-sm">No predictions yet.</p>}
    {users.map((u, i) => <div key={u.id} className="flex justify-between py-2"><span>{i + 1}. {u.name}</span><b className="text-green-400">{u.points} pts</b></div>)}
  </section>;
}
