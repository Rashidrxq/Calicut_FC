import React from "react";
import { fixtures } from "../lib/public-editorial.js";
import { useLiveFixtures } from "../lib/public-api.js";
import { scoreboardCrest } from "../lib/teams.js";
import { dateLabel } from "../lib/editorial-format.js";
import "./scoreboard.css";
import { FixturePoster } from "./FixturePoster";
import { NextFixtureCard } from "./NextFixtureCard";
export const results = fixtures.results.filter(match => !match.stage).sort((a, b) =>
  b.date.localeCompare(a.date),
);
export function NextFixture() {
  const live = useLiveFixtures(fixtures);
  return <NextFixtureCard upcoming={live.upcoming} season={live.season} />;
}
function TeamMark({ name, side }) {
  const file = scoreboardCrest(name);
  return <div className="board-team">{file && <img src={import.meta.env.BASE_URL + file} alt="" width="62" height="68"/>}
    <div><small>{side}</small><strong>{name}</strong></div></div>;
}

export function MatchCentre({ compact = false }) {
  const live = useLiveFixtures(fixtures);
  const liveResults = [...live.results].sort((a, b) => b.date.localeCompare(a.date));
  const m = liveResults[0];
  if (compact && !m) return <section className="last-board" aria-labelledby="last-score-heading"><header><h2 id="last-score-heading">Latest result</h2><span>Super League Kerala</span></header><div className="board-base"><p role="status">Match results awaiting updates.</p><a href="/fixtures">Match centre →</a></div></section>;
  if (compact)
    return (
      <section className="last-board" aria-labelledby="last-score-heading">
        <header><h2 id="last-score-heading">Latest result</h2><span>{m.stage || "Super League Kerala"}</span></header>
        <div className="board-pitch">
          <TeamMark name={m.home} side="Home"/>
          <div className="board-tally"><small>Full time</small><b>{m.score[0]}<i>–</i>{m.score[1]}</b></div>
          <TeamMark name={m.away} side="Away"/>
        </div>
        <div className="board-base"><div><time dateTime={m.date}>{dateLabel(m.date)}</time><span>{m.venue}</span></div><a href="/fixtures">Match centre <span aria-hidden="true">→</span></a></div>
      </section>
    );
  return <FixturePoster season={live.season} results={liveResults} upcoming={live.upcoming} />;
}
