export default function BallFeed({ balls }) {
  return <section className="card">
    <h2 className="font-bold mb-3">Live commentary</h2>
    <div className="space-y-2 max-h-80 overflow-y-auto">
      {!balls.length && <p>Waiting for the first delivery...</p>}
      {[...balls].reverse().map(b => <div key={b.seq} className="flex gap-3 items-center">
        <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center font-bold ${b.wickets ? "bg-red-600" : b.runs >= 4 ? "bg-green-600" : "bg-slate-700"}`}>{b.wickets ? "W" : b.runs}</span>
        <p className="text-sm"><b>{b.over_number}.{b.ball_number}</b> {b.commentary}</p>
      </div>)}
    </div>
  </section>;
}
