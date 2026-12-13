import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, MapPin, X } from "lucide-react";
import { fixtures } from "../lib/public-editorial.js";
import { useLiveFixtures, useLiveSettings } from "../lib/public-api.js";
import { homeAnnouncement } from "../lib/home-announcement.js";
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
  const settings = useLiveSettings(null);
  const ready = settings !== null;
  const latest = useRef({ upcoming: live.upcoming, feature: null });
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const [game, setGame] = useState(null);
  const [feature, setFeature] = useState(null);
  const dismiss = () => { setGame(null); setFeature(null); };

  useEffect(() => {
    latest.current = { upcoming: live.upcoming, feature: homeAnnouncement(settings?.homepage) };
    // Do not hold a stale fixture open when the CMS changes its details or status.
    setGame(current => current ? selectNext(live.upcoming) : null);
  }, [live.upcoming, settings]);

  useEffect(() => {
    if (!ready) return;
    const key = latest.current.feature?.key || seenKey;
    try {
      if (sessionStorage.getItem(key)) return;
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
      const selected = latest.current.feature;
      const next = selected ? null : selectNext(latest.current.upcoming);
      if ((!next && !selected) || document.hidden || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      try { sessionStorage.setItem(key, "1"); } catch { return; }
      if (selected) setFeature(selected);
      else setGame(next);
    }, document.querySelector(".club-intro-loader") ? 1950 : 850);
    return stop;
  }, [ready]);

  useEffect(() => {
    if ((game || feature) && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
      titleRef.current?.focus({ preventScroll: true });
    }
  }, [game, feature]);

  if (feature) return <dialog
    className="cfc-announce cfc-announce-feature"
    ref={dialogRef}
    aria-labelledby="cfc-announce-title"
    aria-describedby={feature.summary ? "cfc-announce-summary" : undefined}
    onClose={dismiss}
    onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
  >
    <div className="cfc-announce-inner">
      <div className="cfc-announce-feature-head cfc-announce-top">
        <span>CALICUT FC<br />CLUB DISPATCH</span>
        <button type="button" aria-label="Close announcement" onClick={() => dialogRef.current?.close()}>
          <X size={21} aria-hidden="true" />
        </button>
      </div>
      {feature.image && <figure className="cfc-announce-feature-photo">
        <img src={feature.image} alt={feature.alt} width="1280" height="720"
          onError={event => { event.currentTarget.hidden = true; }} />
        {feature.source && <figcaption><a href={feature.source} target="_blank" rel="noreferrer">{feature.credit} <ArrowUpRight size={12} aria-hidden="true" /></a></figcaption>}
      </figure>}
      <div className="cfc-announce-stub">
        <div className="cfc-announce-details">
          <h2 id="cfc-announce-title" tabIndex={-1} ref={titleRef}>{feature.title}</h2>
          {feature.summary && <p id="cfc-announce-summary">{feature.summary}</p>}
        </div>
        <a className="cfc-announce-link" href={feature.href}>Read the story <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </div>
  </dialog>;

  if (!game) return null;
  const kickoff = game.kickoff ? new Date(game.kickoff) : null;
  const venue = game.venue && !/^(to be confirmed|tbc|tbd)$/i.test(game.venue.trim()) ? game.venue : null;
  const stage = game.stage || "Upcoming fixture";
  const final = /\bfinal\b/i.test(stage) && !/semi/i.test(stage);
  return <dialog
    className="cfc-announce"
    ref={dialogRef}
    aria-labelledby="cfc-announce-title"
    aria-describedby="cfc-announce-schedule"
    onClose={dismiss}
    onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}
  >
    <div className="cfc-announce-inner">
      <div className="cfc-announce-poster">
        <div className="cfc-announce-top">
          <span>SUPER LEAGUE<br />KERALA</span>
          <button type="button" aria-label="Close matchday announcement" onClick={() => dialogRef.current?.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <div className="cfc-announce-heading">
          <p className="cfc-announce-kicker">{final ? "MATCHDAY ANNOUNCEMENT" : stage}</p>
          <h2 id="cfc-announce-title" tabIndex={-1} ref={titleRef}>{final ? "The final" : "Next match"}<span>.</span></h2>
        </div>
        <div className="cfc-announce-match">
          <ClubBadge name={clubName} />
          <span className="cfc-announce-versus">vs</span>
          <ClubBadge name={game.opponent} />
        </div>
      </div>
      <div className="cfc-announce-stub">
        <div id="cfc-announce-schedule" className="cfc-announce-details">
          <span className="cfc-announce-detail-label">MATCH DETAILS</span>
          {!kickoff && !venue
            ? <p><CalendarDays size={16} aria-hidden="true" /> Kickoff and venue to be confirmed</p>
            : <>
              <p><CalendarDays size={16} aria-hidden="true" /> {kickoff
                ? <time dateTime={game.kickoff}>{dayLabel.format(kickoff)} · {timeLabel.format(kickoff)} IST</time>
                : "Kickoff to be confirmed"}</p>
              <p><MapPin size={16} aria-hidden="true" /> {venue || "Venue to be confirmed"}</p>
            </>}
        </div>
        <a className="cfc-announce-link" href="/fixtures">View fixtures <ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
    </div>
  </dialog>;
}
