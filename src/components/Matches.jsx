import React from "react";
import fixtures from "../../data/fixtures.json";
import "./scoreboard.css";
import { FixturePoster } from "./FixturePoster";
import { NextFixtureCard } from "./NextFixtureCard";
export const results = [...fixtures.results].sort((a, b) =>
  b.date.localeCompare(a.date),
);
export function dateLabel(date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}
export function NextFixture() {
  return <NextFixtureCard upcoming={fixtures.upcoming} season={fixtures.season} />;
}
function TeamMark({ name, side }) {
  const file = {"Calicut FC":"crest.webp","Forca Kochi FC":"kochi.webp"}[name];
  return <div className="board-team">{file && <img src={import.meta.env.BASE_URL + file} alt="" width="62" height="68"/>}
    <div><small>{side}</small><strong>{name}</strong></div></div>;
}

export function MatchCentre({ compact = false }) {
  const m = results[0];
  if (compact && !m) return <section className="last-board" aria-labelledby="last-score-heading"><header><h2 id="last-score-heading">Latest result</h2><span>Super League Kerala</span></header><div className="board-base"><p role="status">Match results awaiting updates.</p><a href="/fixtures">Match centre →</a></div></section>;
  if (compact)
    return (
      <section className="last-board" aria-labelledby="last-score-heading">
        <header><h2 id="last-score-heading">Latest result</h2><span>Super League Kerala</span></header>
        <div className="board-pitch">
          <TeamMark name={m.home} side="Home"/>
          <div className="board-tally"><small>Full time</small><b>{m.score[0]}<i>–</i>{m.score[1]}</b></div>
          <TeamMark name={m.away} side="Away"/>
        </div>
        <div className="board-base"><div><time dateTime={m.date}>{dateLabel(m.date)}</time><span>{m.venue}</span></div><a href="/fixtures">Match centre <span aria-hidden="true">→</span></a></div>
      </section>
    );
  return <FixturePoster season={fixtures.season} results={results} upcoming={fixtures.upcoming} />;
}
