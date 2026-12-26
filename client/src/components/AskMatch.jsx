import { useState } from "react";
import api from "../services/api";
export default function AskMatch() {
  const [question, setQuestion] = useState(""), [answer, setAnswer] = useState("");
  async function ask(e) {
    e.preventDefault();
    setAnswer("Thinking...");
    try { setAnswer((await api.post("/matches/demo/ask", { question })).data.answer); }
    catch (err) { setAnswer(err.response?.data?.error || "Unable to get an answer right now."); }
  }
  return <section className="card">
    <h2 className="font-bold mb-3">Ask the match</h2>
    <form onSubmit={ask} className="flex gap-2"><input className="field min-w-0" placeholder="What is the score?" maxLength={500} required value={question} onChange={e => setQuestion(e.target.value)} /><button className="btn">Ask</button></form>
    <p className="mt-3 text-sm">{answer}</p>
  </section>;
}
