import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, MapPin, X } from "lucide-react";
import { fixtures } from "../lib/public-editorial.js";
import { useLiveFixtures } from "../lib/public-api.js";
import { clubName, teamIdentity } from "../lib/teams.js";
import { nextFixture } from "./next-fixture-model.js";
import "./matchday-announcement.css";

const seenKey = "cfc:matchday-announcement:v1";
const inIndia = { timeZone: "Asia/Kolkata" };
const dayLabel = new Intl.DateTimeFormat("en-GB", { ...inIndia, dateStyle: "medium" });
const timeLabel = new Intl.DateTimeFormat("en-IN", { ...inIndia, timeStyle: "short" });
const selectNext = games => nextFixture(
  games.filter(game => game?.opponent && (!game.matchStatus || game.matchStatus === "SCHEDULED")),
  Date.now(),
);

function ClubBadge({ name }) {
  const team = teamIdentity(name);
  return <div className="cfc-announce-team">
    <div className="cfc-announce-crest">
      {team?.crest
        ? <img src={"/" + team.crest} alt="" width="72" height="72" />
        : <span aria-hidden="true">{name.slice(0, 3).toUpperCase()}</span>}
    </div>
    <strong>{name}</strong>
  </div>;
}

export function MatchdayAnnouncement() {
  const live = useLiveFixtures(fixtures);
  const latest = useRef(live.upcoming);
  const dialogRef = useRef(null);
  const [game, setGame] = useState(null);

  useEffect(() => {
    latest.current = live.upcoming;
    // Do not hold a stale fixture open when the CMS changes its details or status.
    setGame(current => current ? selectNext(live.upcoming) : null);
  }, [live.upcoming]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(seenKey)) return;
    } catch { return; }

    const cancelOn = ["pointerdown", "keydown", "wheel", "touchstart"];
    let timer;
    function stop() {
      window.clearTimeout(timer);
      for (const event of cancelOn) window.removeEventListener(event, stop, true);
    }
    for (const event of cancelOn) window.addEventListener(event, stop, { capture: true, passive: true });

    // Keep the existing club intro, then wait before offering the announcement.
    timer = window.setTimeout(() => {
      stop();
      const next = selectNext(latest.current);
      if (!next || document.hidden || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      try { sessionStorage.setItem(seenKey, "1"); } catch { return; }
      setGame(next);
    }, document.querySelector(".club-intro-loader") ? 1950 : 850);
    return stop;
  }, []);

  useEffect(() => {
    if (game && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [game]);

  if (!game) return null;
  const kickoff = game.kickoff ? new Date(game.kickoff) : null;
  const venue = game.venue && !/^(to be confirmed|tbc|tbd)$/i.test(game.venue.trim()) ? game.venue : null;
  return <dialog
    className="cfc-announce"
    ref={dialogRef}
    aria-labelledby="cfc-announce-title"
    aria-describedby="cfc-announce-schedule"
    onClose={() => setGame(null)}
    onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}
  >
    <div className="cfc-announce-inner">
      <div className="cfc-announce-top">
        <span><i aria-hidden="true" /> SUPER LEAGUE KERALA</span>
        <button type="button" aria-label="Close matchday announcement" onClick={() => dialogRef.current?.close()}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <p className="cfc-announce-kicker">CALICUT FC / MATCHDAY</p>
      <h2 id="cfc-announce-title">{game.stage || "Next fixture"}</h2>
      <div className="cfc-announce-match">
        <ClubBadge name={clubName} />
        <span className="cfc-announce-versus">vs</span>
        <ClubBadge name={game.opponent} />
      </div>
      <div id="cfc-announce-schedule" className="cfc-announce-details">
        <p><CalendarDays size={17} aria-hidden="true" /> {kickoff
          ? <time dateTime={game.kickoff}>{dayLabel.format(kickoff)} · {timeLabel.format(kickoff)} IST</time>
          : "Kickoff to be confirmed"}</p>
        <p><MapPin size={17} aria-hidden="true" /> {venue || "Venue to be confirmed"}</p>
      </div>
      <a className="cfc-announce-link" href="/fixtures">View fixtures <ArrowUpRight size={18} aria-hidden="true" /></a>
    </div>
  </dialog>;
}
