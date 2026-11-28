import React from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import "./fixture-poster.css";

const teams = {
  "Forca Kochi FC": ["kochi.webp", "FKC"],
  "Kannur Warriors FC": ["opponents/kannur.webp", "KWF"],
  "Thiruvananthapuram Kombans FC": ["opponents/kombans.webp", "TKF"],
  "Thrissur Magic FC": ["opponents/thrissur.webp", "TMF"],
  "Malappuram FC": ["opponents/malappuram.webp", "MFC"],
};
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const dayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

function Badge({ name }) {
  const [file, initials] = teams[name] || [null, name.slice(0, 3)];
  return file ? <img className="fp-badge" src={'/' + file} alt="" width="76" height="76" /> : <span className="fp-initials" aria-hidden="true">{initials}</span>;
}

function Venue({ children }) {
  return <div className="fp-venue"><MapPin size={14} aria-hidden="true" />{children || "Venue to be confirmed"}</div>;
}

function ResultCard({ match }) {
  const home = match.home === "Calicut FC";
  const opponent = home ? match.away : match.home;
  const [scored, conceded] = home ? match.score : [...match.score].reverse();
  const outcome = scored === conceded ? "Draw" : scored > conceded ? "Win" : "Loss";
  return <article className="fp-card">
    <div className="fp-ribbon"><span>{home ? "Home" : "Away"}</span><time dateTime={match.date}>{dayLabel.format(new Date(match.date))}</time></div>
    <div className="fp-face"><Badge name={opponent} /><h4>{opponent}</h4>
      <span className="fp-score-label">Calicut FC first</span><p className="fp-score"><span className="sr-only">Calicut FC </span>{scored} <i>–</i> {conceded}<span className="sr-only"> {opponent}</span></p>
      <small>Full time · {outcome}</small>
    </div>
    <Venue>{match.venue}</Venue>
  </article>;
}

export function FixturePoster({ season, results, upcoming }) {
  const months = new Map();
  for (const match of results) {
    const month = match.date.slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(match);
  }
  return <div className="fixture-poster">
    <div className="wrap">
      <header className="fp-mast"><div><p className="fp-label">Calicut FC <b>/</b> Match centre</p><h1>Fixtures<span>.</span></h1></div>
        <div className="fp-season"><span>Super League Kerala</span><strong>{season}</strong></div>
      </header>
      <section className="fp-next"><h2 className="fp-label">Up next</h2>
        {upcoming.length ? upcoming.map(game => <article key={game.opponent + game.stage + game.kickoff} className="fp-next-game">
          <Badge name={game.opponent} /><div><p className="fp-label">{game.stage}</p><h3>Calicut FC <i>vs</i> {game.opponent}</h3></div>
          <div className="fp-next-info">{game.kickoff ? <time dateTime={game.kickoff}>{new Date(game.kickoff).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"})} IST</time> : <strong>Kickoff to be confirmed</strong>}<span>{game.venue || "Venue to be confirmed"}</span></div>
        </article>) : <p>Awaiting the next fixture announcement.</p>}
      </section>
      <section className="fp-results"><header><h2>Results</h2><a href="https://www.superleaguekerala.com/standings">SLK standings <ArrowUpRight size={16} aria-hidden="true" /></a></header>
        {!results.length && <p role="status">Match results awaiting updates.</p>}{Array.from(months, ([key, games]) => <section className="fp-month" key={key}><h3>{monthLabel.format(new Date(games[0].date))}</h3><div className="fp-grid">{games.map(m => <ResultCard key={m.date + m.home + m.away} match={m} />)}</div></section>)}
      </section>
    </div>
  </div>;
}
