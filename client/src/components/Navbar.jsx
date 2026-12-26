import { useNavigate } from "react-router-dom";
export default function Navbar({ name, connected }) {
  const navigate = useNavigate();
  return <nav className="flex justify-between items-center p-4 border-b border-slate-800">
    <h1 className="text-xl font-black text-green-400">Krikbuzz Live</h1>
    <div className="flex gap-3 items-center text-sm">
      <span className="hidden sm:block">{name}</span>
      <span className={connected ? "text-green-400" : "text-red-400"}>{connected ? "● Connected" : "● Reconnecting"}</span>
      <button className="bg-slate-800 px-3 py-2 rounded-lg" onClick={() => { localStorage.clear(); navigate("/login"); }}>Log out</button>
    </div>
  </nav>;
}
