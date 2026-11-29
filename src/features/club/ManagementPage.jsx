import React from "react";
import launchPhoto from "../../assets/season-launch.webp";
import sections from "../../../data/club-sections.json";
import "./management.css";

const launch =
  "https://businessnewsmatrix.com/business/calicut-fc-unveils-its-squad-ahead-of-the-upcoming-season";
const directory = "https://www.the-aiff.com/club/16381";
const leaders = [
  [
    "V K Mathews",
    "Founder-chairman & owner",
    "The Executive Chairman of IBS Group launched Calicut FC ahead of the inaugural Super League Kerala season in 2024.",
  ],
  [
    "Hannah Mathews",
    "Co-owner",
    "At the 2026 squad launch, she joined the unveiling of the ‘Say No To Drugs’ red card campaign.",
  ],
  [
    "Korath V Mathew",
    "Chief executive officer",
    "He introduced the new season at the Calicut Beach launch. The AIFF club directory also lists him as president.",
  ],
];

export function ManagementPage() {
  return (
    <article className="management-page">
      <header className="mg-cover">
        <div className="wrap mg-cover-grid">
          <div>
            <a className="mg-back" href="/club">
              ← The Club
            </a>
            <h1>
              Management
              <br />
              <em>&amp; organisers</em>
            </h1>
            <p>
              The people leading Calicut FC and the organisations behind Super
              League Kerala.
            </p>
          </div>
          <figure>
            <img
              src={launchPhoto}
              alt="Calicut FC players and club representatives on stage at the Season 3 squad launch"
              fetchPriority="high"
            />
            <figcaption>
              Calicut Beach · Season 3 squad launch <span>September 2026</span>
            </figcaption>
          </figure>
        </div>
      </header>
      <div className="wrap mg-content">
        <section className="mg-section">
          <div className="mg-section-title">
            <h2>Club leadership</h2>
            <a href={launch}>Season launch report</a>
          </div>
          <div className="mg-people">
            {leaders.map(([name, role, summary]) => (
              <article key={name}>
                <small>{role}</small>
                <h3>{name}</h3>
                <p>{summary}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="mg-registration">
          <div>
            <small>AIFF CLUB REGISTER</small>
            <h2>Club registration</h2>
          </div>
          <div>
            <h3>Futurepoint Sports and Entertainments Pvt Ltd</h3>
            <p>
              The All India Football Federation lists Calicut Football Club
              under this organisation. Its directory entry includes the club’s
              registered contact details.
            </p>
            <a href={directory}>View the AIFF record</a>
          </div>
        </section>
        <section className="mg-section">
          <div className="mg-section-title">
            <h2>League organisers</h2>
            <small>INAUGURAL SEASON / 2024</small>
          </div>
          <div className="mg-organisers">
            <div>
              <h3>Super League Kerala</h3>
              <p>
                Calicut represented Kozhikode as one of the six inaugural
                franchises. Contemporary competition coverage names the
                following organisations behind the league’s launch.
              </p>
              <a href="https://khelnow.com/football/indian-football-where-and-how-to-watch-super-league-kerala-202409">
                2024 competition guide
              </a>
            </div>
            <ul>
              <li>Kerala Football Association</li>
              <li>Scoreline Sports</li>
              <li>Unified Football Sports Development Pvt Ltd</li>
            </ul>
          </div>
        </section>
        <details className="mg-more">
          <summary>Explore the club</summary>
          <div>
            {sections
              .filter((s) => s.path !== "club/management")
              .map((s) => (
                <a key={s.path} href={"/" + s.path}>
                  {s.label}
                </a>
              ))}
          </div>
        </details>
      </div>
    </article>
  );
}
