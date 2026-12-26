export default function Scoreboard({ score }) {
  return <section className="card !bg-green-950">
    <p className="text-green-300 font-bold">India vs Australia, innings {score.innings}</p>
    <h2 key={`${score.runs}/${score.wickets}`} className="pop w-fit text-5xl font-black my-3">{score.runs}/{score.wickets}</h2>
    <p>Overs: {score.overs} | Run rate: {score.runRate}</p>
  </section>;
}
