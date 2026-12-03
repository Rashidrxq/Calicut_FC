import React, { useEffect, useRef, useState } from "react";
import squad from "../../data/squad.json";
import { useLivePlayers } from "../lib/public-api.js";
import { Socials, socials } from "./Layout";
import { DirectoryCard } from "./Players";
import { FanHero } from "./FanHero";
import "./squad.css";
const positions = {
  All: "All positions",
  GK: "Goalkeepers",
  DEF: "Defenders",
  MID: "Midfielders",
  FWD: "Forwards",
};
function PositionSection({ label, players }) {
  return (
    <details className="position-section" open>
      <summary>
        <h2>
          {label}
          <span aria-hidden="true" className="position-chevron" />
        </h2>
      </summary>
      <ul className="directory-list" aria-label={label}>
        {players.map((player) => (
          <li key={player.slug}>
            <DirectoryCard player={player} />
          </li>
        ))}
      </ul>
    </details>
  );
}
export function Squad() {
  const liveSquad = useLivePlayers(squad);
  const [filter, setFilter] = useState("All");
  const groups = Object.entries(positions)
    .filter(([key]) => key !== "All" && (filter === "All" || key === filter))
    .map(([key, label]) => ({
      key,
      label,
      players: liveSquad
        .filter((p) => p.position === key)
        .sort((a, b) => a.number - b.number),
    }));
  return (
    <div className="team-directory">
      <header className="team-banner">
        <div className="wrap">
          <div className="team-banner-copy">
            <span>CALICUT FC / 2026–27</span>
            <h1>
              Men’s first
              <br />
              <em>team.</em>
            </h1>
            <a className="button" href="/squad/matchday">MATCHDAY LINE-UP ↗</a>
          </div>
          <div className="team-lineup" aria-hidden="true">
            {["emil-benny", "maximiliano-urruti", "mirshad-michu"].map(
              (slug) => (
                <img key={slug} src={"players/" + slug + ".webp"} alt="" />
              ),
            )}
          </div>
        </div>
      </header>
      <div className="team-toolbar">
        <div className="wrap" role="group" aria-label="Filter by position">
          {Object.entries(positions).map(([key, label]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {key === "All" ? "All players" : label}
            </button>
          ))}
        </div>
      </div>
      <div className="wrap team-groups">
        <span className="sr-only" role="status">
          {groups.reduce((n, g) => n + g.players.length, 0)} players in
          selection
        </span>
        {groups.map(({ key, label, players }) => (
          <PositionSection key={filter + key} label={label} players={players} />
        ))}
      </div>
    </div>
  );
}
function XFeed() {
  const container = useRef(null);
  useEffect(() => {
    let active = true;
    const render = () => {
      if (active && window.twttr?.widgets)
        window.twttr.widgets.createTimeline(
          { sourceType: "profile", screenName: "calicutfc" },
          container.current,
          { height: 410, theme: "dark" },
        );
    };
    let script = document.querySelector("#x-widgets");
    if (!script) {
      script = document.createElement("script");
      script.id = "x-widgets";
      script.src = "https://platform.twitter.com/widgets.js";
      document.head.append(script);
    }
    script.addEventListener("load", render);
    render();
    return () => {
      active = false;
      script.removeEventListener("load", render);
    };
  }, []);
  return <div ref={container} />;
}
export function Fans() {
  const [feed, setFeed] = useState(null);
  return (
    <>
      <FanHero />
      <section className="wrap block fan-zone-content" id="from-the-stands" aria-labelledby="fan-stands-title">
      <div className="sectionhead"><div><span className="kicker">THE SUPPORTERS’ END / COMMUNITY</span><h2 id="fan-stands-title">From the stands<span>.</span></h2></div><a href="/account">WRITE A FAN STORY ↗</a></div>
      <p>
        Choose a network to load its feed, or visit the club profile directly.
      </p>
      <div className="filters">
        {Object.keys(socials).map((n) => (
          <button
            aria-pressed={feed === n}
            onClick={() => setFeed(feed === n ? null : n)}
            key={n}
          >
            {n}
          </button>
        ))}
      </div>
      {feed && (
        <section className="feed">
          <a href={socials[feed]}>Open the club on {feed} ↗</a>
          {feed === "X" ? (
            <XFeed />
          ) : (
            <iframe
              title={feed + " club feed"}
              loading="lazy"
              src={
                feed === "Instagram"
                  ? "https://www.instagram.com/calicut_fc_official/embed/"
                  : "https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Fcalicutfootballclub&tabs=timeline&height=410&width=340"
              }
            />
          )}
        </section>
      )}
      <Socials />
      <div className="nextgrid">
        <div>
          <h3>Membership</h3>
          <p>Interested in supporting matchdays and the fan community?</p>
          <a className="button" href="/fans/register">FAN & VOLUNTEER REGISTRATION ↗</a>
        </div>
        <div>
          <h3>Merchandise</h3>
          <p>Shop announcements will appear on the club’s official channels.</p>
          <a className="button" href="/store">EXPLORE CLUB STORE ↗</a>
        </div>
      </div>
      </section>
    </>
  );
}
