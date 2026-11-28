import imageDimensions from "virtual:image-dimensions";
import React, { useState } from "react";
import squad from "../../data/squad.json";
import { relatedPlayers } from "../seo/related-players.mjs";
import { crest } from "./Layout";
import "./players.css";

const roles = {
  GK: "Goalkeeper",
  DEF: "Defender",
  MID: "Midfielder",
  FWD: "Forward",
};
const nations = { IND: "India", ARG: "Argentina", BRA: "Brazil" };
const profileUrl = (p) => "/squad/" + p.slug;

export function playerForRoute(route) {
  return squad.find((p) => route === "squad/" + p.slug);
}

function PlayerImage({ player, priority = false }) {
  const [failed, setFailed] = useState(false);
  if (player.photo && !failed) {
    return (
      <img
        className="player-photo"
        src={player.photo ? "/" + player.photo.replace(/^\//, "") : undefined}
        alt={priority ? player.name + " portrait" : ""}
        {...imageDimensions[player.photo]}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "auto" : "async"}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className="shirt-art" aria-hidden="true">
      <div>
        <img src={crest} alt="" />
        <b>{player.number}</b>
      </div>
    </div>
  );
}

const flags = { IND: "🇮🇳", ARG: "🇦🇷", BRA: "🇧🇷" };

export function DirectoryCard({ player }) {
  const [first, ...rest] = player.name.split(" ");
  return (
    <a className="directory-card" href={profileUrl(player)}>
      <div className="directory-copy">
        <span className="directory-number">
          <span className="sr-only">Shirt number </span>
          {player.number}
        </span>
        <h3>
          {first}
          {rest.length > 0 && (
            <>
              {" "}
              <span>{rest.join(" ")}</span>
            </>
          )}
        </h3>
        <span className="directory-country">
          <span aria-hidden="true">{flags[player.country]}</span>{" "}
          {nations[player.country] || player.country}
        </span>
      </div>
      <div className="directory-portrait">
        <PlayerImage player={player} />
      </div>
    </a>
  );
}

export function PlayerCard({ player }) {
  return (
    <a href={profileUrl(player)} className="roster-card">
      <div className="roster-art">
        <span className="card-no" aria-hidden="true">
          {player.number}
        </span>
        <PlayerImage key={player.slug} player={player} />
      </div>
      <div className="roster-caption">
        <span className="player-label">
          #{player.number} · {roles[player.position]} / {player.country}
        </span>
        <h3>{player.name}</h3>
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
    </a>
  );
}

function Pitch({ position }) {
  const x = { GK: 9, DEF: 27, MID: 51, FWD: 80 }[position];
  return (
    <figure className="role-map">
      <figcaption>{roles[position]}</figcaption>
      <svg
        viewBox="0 0 100 60"
        role="img"
        aria-label={roles[position] + " area of the pitch"}
      >
        <g stroke="#5a888b" strokeWidth=".8" fill="none">
          <rect x="2" y="2" width="96" height="56" />
          <path d="M50 2v56 M2 16h15v28H2 M98 16H83v28h15 M2 23h6v14H2 M98 23h-6v14h6" />
          <circle cx="50" cy="30" r="8" />
        </g>
        <circle cx={x} cy="30" r="6" fill="#0bbbae" opacity=".25" />
        <circle cx={x} cy="30" r="2.8" fill="#00685f" />
      </svg>
    </figure>
  );
}

const statLabels = {
  "Match Played": "Appearances",
  Minutes: "Minutes played",
  Goals: "Goals",
  Assists: "Assists",
  "Passes completed": "Completed passes",
  Interceptions: "Interceptions",
  Saves: "Saves",
};

export function PlayerProfile({ player }) {
  const parts = player.name.split(" ");
  const surname = parts.pop();
  const teammates = relatedPlayers(player, squad);
  return (
    <>
      <section className="profile-cover">
        <div className="wrap profile-frame">
          <div className="profile-copy">
            <a href="/squad" className="profile-back" aria-label="Back to Calicut FC first team">
              ← First team
            </a>
            <p className="player-label">SLK / 2026–27</p>
            <h1>
              {parts.length > 0 && <span>{parts.join(" ")}</span>}
              {surname}
            </h1>
            <p className="profile-meta">
              <b>#{player.number}</b> {roles[player.position]} <i />{" "}
              {nations[player.country]}
            </p>
          </div>
          <div className="portrait-stage">
            <span aria-hidden="true">{player.number}</span>
            <PlayerImage key={player.slug} player={player} priority />
          </div>
        </div>
      </section>
      <section className="profile-sheet">
        <div className="wrap profile-columns">
          <div>
            <span className="sheet-kicker">
              FIRST TEAM / {String(player.number).padStart(2, "0")}
            </span>
            <h2>Player dossier</h2>
            <dl className="dossier">
              {Object.entries({
                Name: player.leagueName || player.name,
                Nationality: nations[player.country],
                "Shirt number": player.number,
              }).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <Pitch position={player.position} />
          </div>
          <div>
            <span className="sheet-kicker">SUPER LEAGUE KERALA</span>
            <h2>Season statistics</h2>
            {player.stats ? (
              <>
                <dl className="player-stats">
                  {Object.entries(player.stats).map(([key, value]) => (
                    <div key={key}>
                      <dd>{value}</dd>
                      <dt>{statLabels[key]}</dt>
                    </div>
                  ))}
                </dl>
                <p>League archive snapshot · Checked 28 November 2026</p>
              </>
            ) : (
              <p>
                Individual match statistics are awaiting confirmation for this
                player.
              </p>
            )}
            <a
              className="league-record"
              href="https://www.superleaguekerala.com/all-players/"
            >
              SLK player records ↗
            </a>
            {player.photo && (
              <p className="portrait-credit">
                Player portrait: Super League Kerala
              </p>
            )}
          </div>
        </div>
      </section>
      <section className="wrap block">
        <div className="sectionhead">
          <h2>More first team</h2>
          <a href="/squad" aria-label="View the full Calicut FC squad">FULL SQUAD ↗</a>
        </div>
        <div className="roster-list">
          {teammates.map((p) => (
            <PlayerCard key={p.slug} player={p} />
          ))}
        </div>
      </section>
    </>
  );
}
