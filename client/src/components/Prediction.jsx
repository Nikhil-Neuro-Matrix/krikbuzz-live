import { useState } from "react";
import api from "../services/api";
export default function Prediction({ innings, over }) {
  const [message, setMessage] = useState("");
  async function predict(bucket) {
    try { setMessage((await api.post("/matches/demo/predictions", { innings, over, bucket })).data.message); }
    catch (e) { setMessage(e.response?.data?.error || "Prediction failed"); }
  }
  return <section className="card">
    <h2 className="font-bold mb-3">{over < 20 ? `Predict runs in over ${over + 1}` : "Innings predictions closed"}</h2>
    <div className="grid grid-cols-3 gap-2">{["0-5", "6-10", "11+"].map(b => <button key={b} className="btn" onClick={() => predict(b)}>{b}</button>)}</div>
    <p aria-live="polite" className="text-sm mt-3">{message}</p>
  </section>;
}
