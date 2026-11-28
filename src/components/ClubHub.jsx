import { StadiumPage } from "./StadiumPage";
import { ScoutsPage } from "./ScoutsPage";
import { PartnersPage } from "./PartnersPage";
import { ManagementPage } from "./ManagementPage";
import React from "react";
import sections from "../../data/club-sections.json";
import honours from "../../data/honours.json";
import { AboutClub } from "./AboutClub";
import { crest, socials } from "./Layout";
import champions from "../assets/champions.webp";
import kit from "../assets/home-kit.webp";
import shield from "../assets/shield.webp";
import "./club-hub.css";

const aiff = "https://www.the-aiff.com/club/16381";
const league = "https://www.superleaguekerala.com/";
function Identity() {
  return (
    <>
      <div className="crest-study">
        <img
          src={crest}
          alt="Calicut crest with a lighthouse above the club name and a football below"
        />
        <div>
          <h2>The lighthouse</h2>
          <p>
            The lighthouse rises above the Calicut name. A football and stars
            sit below it, framed by the same navy and teal seen on the team’s
            shirts.
          </p>
        </div>
      </div>
      <h3>Matchday colours</h3>
      <div className="colour-strip">
        {["Navy", "Teal", "White"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <h3>The Beacons</h3>
      <p>
        Calicut’s supporters call themselves the Beacons. On matchdays, EMS
        Corporation Stadium is their home end.
      </p>
      <a href="/fans">Visit the fan zone →</a>
    </>
  );
}
function Honours() {
  return (
    <>
      <h2>The honours archive</h2>
      {honours.map((h) => (
        <article className="honour-entry" key={h.year}>
          <b>{h.year}</b>
          <div>
            <small>SEASON {h.season}</small>
            <h3>{h.honour}</h3>
            <p>{h.summary}</p>
            <strong>
              Calicut FC {h.score.join("–")} {h.opponent}
            </strong>
          </div>
        </article>
      ))}
    </>
  );
}
function Stadium() {
  return (
    <>
      <h2>EMS Corporation Stadium</h2>
      <p className="chapter-lead">
        Kozhikode, Kerala. Calicut play their home SLK fixtures here, and it was
        on this pitch that the club won its inaugural championship in November
        2024.
      </p>
      <h3>Plan your matchday</h3>
      <p>
        Check the fixture listing for the opponent, confirmed kickoff and venue
        before setting out. The league publishes ticket information for
        individual matches.
      </p>
      <div className="chapter-links">
        <a href="https://www.google.com/maps/search/?api=1&query=EMS+Corporation+Stadium+Kozhikode">
          Open stadium map ↗
        </a>
        <a href="/fixtures">Fixtures & results →</a>
        <a href={league}>SLK ticket information ↗</a>
      </div>
    </>
  );
}
function Careers() {
  return (
    <>
      <h2>Working with Calicut FC</h2>
      <p className="chapter-lead">
        This supporter site currently has no verified vacancies to list. For a
        role or internship, contact the club directly or check its official
        announcements.
      </p>
      <h3>Make an enquiry</h3>
      <p>
        Mention the area you’re interested in, your availability and one example
        of your work. For media or design roles, include a portfolio link.
      </p>
      <div className="chapter-links">
        <a href="mailto:calicutfootballclub2024@gmail.com?subject=Career%20enquiry">
          Email the club →
        </a>
        <a href={socials.Instagram}>Official Instagram ↗</a>
        <a href={aiff}>Club contact record ↗</a>
      </div>
    </>
  );
}
const chapters = {
  "club/identity": Identity,
  "club/honours": Honours,
  "club/stadium": Stadium,
  "club/careers": Careers,
};
export function ClubHub({ section }) {
  if (section.path === "club/stadium") return <StadiumPage />;
  if (section.path === "club/scouts") return <ScoutsPage />;
  if (section.path === "club") return <AboutClub />;
  if (section.path === "club/management") return <ManagementPage />;
  if (section.path === "club/partners") return <PartnersPage />;
  const Content = chapters[section.path];
  const image =
    {
      "club/identity": kit,
      "club/careers": shield,
    }[section.path] || champions;
  return (
    <div className="club-hub">
      <header className="club-mast">
        <img src={image} alt="" />
        <div className="wrap">
          <div className="club-eyeline">
            CALICUT FC <span>/</span> THE CLUB
          </div>
          <h1>{section.label}</h1>
          <p>{section.description}</p>
        </div>
      </header>
      <div className="wrap club-body">
        <aside className="chapter-index" aria-label="Club sections">
          {sections.map((item) => (
            <a
              key={item.path}
              href={"/" + item.path}
              aria-current={section.path === item.path ? "page" : undefined}
            >
              {item.label}
              <span aria-hidden="true">→</span>
            </a>
          ))}
        </aside>
        <article className="chapter-content">
          <Content />
        </article>
      </div>
    </div>
  );
}
