import { useState } from "react";
import api from "../services/api";
export default function FanChat({ messages }) {
  const [text, setText] = useState(""), [error, setError] = useState("");
  async function send(e) {
    e.preventDefault();
    try { await api.post("/matches/demo/chat", { text }); setText(""); setError(""); }
    catch (err) { setError(err.response?.data?.error || "Could not send message"); }
  }
  return <section className="card">
    <h2 className="font-bold mb-3">Fan chat</h2>
    <div className="h-48 overflow-y-auto space-y-2">{messages.map(m => <p key={m.id} className="text-sm break-words"><b className="text-green-400">{m.name}:</b> {m.text}</p>)}</div>
    <form onSubmit={send} className="flex gap-2 mt-3"><input className="field min-w-0" placeholder="Say something..." maxLength={500} required value={text} onChange={e => setText(e.target.value)} /><button className="btn">Send</button></form>
    <p role="alert" className="text-red-400 text-sm">{error}</p>
  </section>;
}
