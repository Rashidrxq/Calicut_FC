import React, { useState } from "react";
import sections from "../../data/club-sections.json";
import honours from "../../data/honours.json";
import fixtures from "../../data/fixtures.json";
import { useLiveClubSections, useLiveFixtures, useLiveHonours } from "../lib/public-api.js";
import champions from "../assets/champions.webp";
import shield from "../assets/shield.webp";
import kit from "../assets/home-kit.webp";
import { crest } from "./Layout";
import "./about-club.css";

const archiveImages = { 2024: champions, 2026: shield };

function HonoursArchive() {
  const liveHonours = useLiveHonours(honours);
  const [year, setYear] = useState(liveHonours.at(-1)?.year);
  const entry = liveHonours.find((item) => item.year === year) ?? liveHonours.at(-1);
  if (!entry) return <section className="ac-archive"><div className="wrap"><h2>Honours archive</h2><p role="status">Honours records awaiting updates.</p></div></section>;
  return (
    <section className="ac-archive">
      <div className="wrap">
        <div className="ac-archive-heading">
          <h2>Honours archive</h2>
          <div
            className="ac-years"
            role="group"
            aria-label="Choose an honours season"
          >
            {liveHonours.map((h) => (
              <button
                key={h.year}
                aria-pressed={year === h.year}
                onClick={() => setYear(h.year)}
              >
                {h.year}
              </button>
            ))}
          </div>
        </div>
        <div className="ac-record" aria-live="polite">
          {archiveImages[year] && <img
            src={archiveImages[year]}
            alt={
              year === 2024
                ? "Calicut lifting the inaugural SLK trophy"
                : "Maximiliano Urruti celebrating against Kannur"
            }
            loading="lazy"
          />}
          <div>
            <small>SEASON {String(entry.season).padStart(2, "0")}</small>
            <h3>{entry.honour}</h3>
            <p>{entry.summary}</p>
            <dl className="ac-score">
              <div>
                <dt>Calicut FC</dt>
                <dd>{entry.score[0]}</dd>
              </div>
              <div>
                <dt>{entry.opponent}</dt>
                <dd>{entry.score[1]}</dd>
              </div>
            </dl>
            <a href="/club/honours">View all honours →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutClub() {
  const liveSections = useLiveClubSections(sections);
  const liveFixtures = useLiveFixtures(fixtures);
  return (
    <article className="about-feature">
      <header className="ac-cover">
        <div className="wrap ac-cover-inner">
          <div className="ac-cover-copy">
            <div className="ac-mastline">
              <img src={crest} alt="" />
              <span>
                CALICUT FOOTBALL CLUB
                <br />
                EST. MAY 2024
              </span>
            </div>
            <h1>
              Made in
              <br />
              <em>Kozhikode.</em>
            </h1>
            <p>
              From the terraces at EMS to the first Super League Kerala title.
              This is the story of Calicut FC.
            </p>
          </div>
          <figure className="ac-front-photo">
            <img
              src={champions}
              fetchPriority="high"
              alt="Calicut FC players lifting the trophy under red lights after the inaugural league final"
            />
            <figcaption>
              <time dateTime="2024-11-10">10 November 2024</time>
              <span>EMS Corporation Stadium</span>
            </figcaption>
          </figure>
        </div>
      </header>
      <section className="ac-story wrap">
        <div>
          <span className="ac-label">OUR BEGINNINGS</span>
          <h2>
            A club for <br />
            the city.
          </h2>
        </div>
        <div>
          <p className="ac-lead">
            Six months after Calicut Football Club was founded, its players
            lifted a trophy in front of their home crowd.
          </p>
          <p>
            V K Mathews founded the club in May 2024 to represent Kozhikode in
            Super League Kerala. On 10 November, the first final brought Forca
            Kochi FC to EMS Corporation Stadium. Calicut won 2–1.
          </p>
          <p>
            The club went on to become the first SLK franchise to secure a
            corporate entry into the Kerala Premier League. In the stands,
            Calicut’s supporters are known as the Beacons.
          </p>
          <a href="/club/stadium">Explore our home ground →</a>
        </div>
      </section>
      <HonoursArchive />
      <section className="wrap ac-identity">
        <div className="ac-kit">
          <img
            src={kit}
            loading="lazy"
            alt="The lighthouse crest stitched into Calicut’s navy and teal shirt"
          />
        </div>
        <div>
          <span className="ac-label">CLUB IDENTITY</span>
          <h2>
            The lighthouse
            <br />
            on the shirt.
          </h2>
          <p>
            Navy and teal stripes carry the lighthouse, the stars and the
            Calicut name. For the Beacons, these are the colours of home.
          </p>
          <a href="/club/identity">Explore the crest and colours →</a>
        </div>
      </section>
      <section className="ac-directory">
        <div className="wrap">
          <h2>Inside Calicut FC</h2>
          <div className="ac-links">
            <a className="ac-ground-link" href="/club/stadium">
              <img src={shield} alt="" loading="lazy" />
              <span><small>OUR STADIUM</small>EMS Corporation Stadium</span>
              <i className="ac-chevron" aria-hidden="true" />
            </a>
            <div className="ac-chapter-list">
              {liveSections.filter(s => !["club","club/stadium"].includes(s.path)).map(s =>
                <a key={s.path} href={"/"+s.path}>
                  {s.label}<i className="ac-chevron" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <details>
            <summary>Across Super League Kerala</summary>
            <p>
              {(liveFixtures.leagueClubs || [])
                .filter((n) => n !== "Calicut FC")
                .join(" · ")}
            </p>
            <a href="/fixtures">Fixtures & results →</a>
          </details>
        </div>
      </section>
    </article>
  );
}
