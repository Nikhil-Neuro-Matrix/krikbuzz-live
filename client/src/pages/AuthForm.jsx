import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
export default function AuthForm({ signup }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [state, setState] = useState("walk"), [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setState(s => s === "walk" ? "idle" : s), 2600); return () => clearTimeout(t); }, []);
  async function submit(e) {
    e.preventDefault();
    setError(""); setState("busy");
    try {
      const { data } = await api.post(signup ? "/auth/signup" : "/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setState("win");
      setTimeout(() => navigate("/"), 1200);
    } catch (err) { setState("lose"); setError(err.response?.data?.error || "Server unavailable"); }
  }
  const input = (key, type, label) => <input className="field" aria-label={label} minLength={signup && key === "password" ? 8 : undefined} type={type} placeholder={label} required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />;
  return <div className={`stage ${state}`}>
    <div className="carry">
    <Boy />
    <form onSubmit={submit} className="card panel space-y-4">
      <h1 className="text-3xl font-black text-green-400">Krikbuzz Live</h1>
      {signup && input("name", "text", "Full name")}
      {input("email", "email", "Email")}
      {input("password", show ? "text" : "password", "Password (minimum 8 characters)")}
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <button className="btn w-full" disabled={state === "busy" || state === "win"}>{state === "busy" ? "Checking..." : state === "win" ? "Welcome! 🎉" : signup ? "Create account" : "Log in"}</button>
      <Link className="block text-center text-green-400" to={signup ? "/login" : "/signup"}>{signup ? "Already registered? Log in" : "New user? Sign up"}</Link>
    </form>
    </div>
    <span className="flyball" aria-hidden="true" />
  </div>;
}

function Boy() {
  return <svg className="boy" viewBox="0 0 100 190" aria-hidden="true">
    <g className="leg back"><path d="M45 115 40 172h14" /></g>
    <g className="leg"><path d="M55 115 60 172h14" /></g>
    <path d="M50 68v50" stroke="#22c55e" strokeWidth="28" strokeLinecap="round" />
    <circle cx="50" cy="38" r="20" fill="#f1b98a" />
    <path d="M29 34q2-24 24-22t19 18h14v6H29z" fill="#2563eb" />
    <circle cx="59" cy="40" r="2.5" fill="#111" /><path d="M54 49q6 5 11 0" stroke="#111" strokeWidth="2" fill="none" />
    <path className="arm" d="M50 76 72 100 99 96" stroke="#f1b98a" strokeWidth="9" fill="none" strokeLinecap="round" />
  </svg>;
}
