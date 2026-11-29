import React from "react";
import { KitShowcase } from "./KitShowcase";
import sections from "../../../data/club-sections.json";
import kit from "../../assets/home-kit.webp";
import launch from "../../assets/season-launch.webp";
import "./partners.css";

const launchReport =
  "https://www.pninews.com/calicut-fc-unveils-season-3-jersey-through-a-series-of-fan-engagement-activities/";

export function PartnersPage() {
  return (
    <article className="partner-edition">
      <header className="pe-hero">
        <div className="wrap pe-cover">
          <div>
            <a className="pe-back" href="/club">
              ← The Club
            </a>
            <h1>
              Partners
              <br />
              <em>&amp; sponsors</em>
            </h1>
            <p>
              The names behind Calicut’s navy and teal shirt for the 2026–27
              Super League Kerala season.
            </p>
          </div>
          <figure>
            <img
              src={kit}
              alt="Detail of the lighthouse crest on the striped Calicut FC shirt"
              fetchPriority="high"
            />
            <figcaption>
              Home shirt <span>Season 03</span>
            </figcaption>
          </figure>
        </div>
      </header>
      <KitShowcase />
      <section className="pe-launch">
        <div className="wrap pe-launch-grid">
          <img
            src={launch}
            alt="Calicut FC’s first team wearing the Season 3 shirt at the squad launch"
            loading="lazy"
          />
          <div>
            <small>KOZHIKODE · SEPTEMBER 2026</small>
            <h2>The shirt reveal</h2>
            <p>
              Calicut unveiled the shirt online on 13 September. At Calicut
              Beach, fans watched a jersey emerge from a block of melting ice. A
              citywide treasure hunt followed, with clues shared through the
              club’s social channels.
            </p>
            <a href={launchReport}>Read the launch report</a>
          </div>
        </div>
      </section>
      <section className="wrap pe-enquiries">
        <div>
          <h2>Partnership enquiries</h2>
          <p>
            For sponsorship enquiries, contact Calicut FC through its registered
            club email.
          </p>
        </div>
        <a href="mailto:calicutfootballclub2024@gmail.com?subject=Partnership%20enquiry">
          Email the club <span aria-hidden="true">→</span>
        </a>
      </section>
      <details className="wrap pe-more">
        <summary>Explore the club</summary>
        <div>
          {sections
            .filter((s) => s.path !== "club/partners")
            .map((s) => (
              <a key={s.path} href={"/" + s.path}>
                {s.label}
              </a>
            ))}
        </div>
      </details>
    </article>
  );
}
