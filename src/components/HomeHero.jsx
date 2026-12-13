import React, { useRef, useState } from "react";
import Crosshair from "./Crosshair";
import { useCrosshairEnabled } from "../hooks/useCrosshairEnabled.js";
import squad from "../../data/squad.json";
import honours from "../../data/honours.json";
import { resolvePublicMediaSrc, useLiveHonours, useLivePlayers, useLiveSettings } from "../lib/public-api.js";
import { crest } from "./Layout";
import { homeAnnouncement } from "../lib/home-announcement.js";
import "./home-hero.css";

const featured = ["maximiliano-urruti", "emil-benny", "mirshad-michu"]
  .map(slug => squad.find(player => player.slug === slug)).filter(Boolean);
const roles = { FWD: "Forward", MID: "Midfielder", GK: "Goalkeeper" };
const shield = honours.find(honour => honour.year === 2026 && honour.season === 3);

export function HomeHero() {
  const liveSquad = useLivePlayers(squad);
  const liveHonours = useLiveHonours(honours);
  const settings = useLiveSettings();
  const hp = settings?.homepage || {};
  const announcement = homeAnnouncement(hp);
  const liveFeatured = ["maximiliano-urruti", "emil-benny", "mirshad-michu"]
    .map(slug => liveSquad.find(player => player.slug === slug)).filter(Boolean);
  const liveShield = liveHonours.find(honour => honour.year === 2026 && honour.season === 3) || shield;
  const [active, setActive] = useState(0);
  const heroRef = useRef(null);
  const crosshairEnabled = useCrosshairEnabled();
  const player = liveFeatured[active] || liveFeatured[0] || featured[0];
  return <section ref={heroRef} className="match-poster" aria-labelledby="poster-title">
    <div className="poster-field" aria-hidden="true"><div className="pitch-markings" /></div>
    <div className="poster-layout">
      <div className="poster-intro">
        <p className="poster-city"><span aria-hidden="true" /> {hp.heroEyebrow || "KOZHIKODE, KERALA"}</p>
        <h1 id="poster-title" className={hp.heroHeadline?.length > 18 ? "poster-title-long" : undefined}>{hp.heroHeadline ? hp.heroHeadline : <>Calicut<br /><em>Football</em><br />Club<span>.</span></>}</h1>
        <p className="poster-motto">{hp.heroSubheadline || <>Kerala’s passion.<br />One league. One vision.</>}</p>
        <a className="poster-button" href={announcement?.href || "/club"}>{announcement ? "Read the story" : "Discover the club"} <span aria-hidden="true">↗</span></a>
      </div>
      <div className="poster-athlete">{player ? <>
        <div className="poster-shirt-number" aria-hidden="true">{player.number}</div>
        <img key={player.slug} className="poster-portrait" src={resolvePublicMediaSrc(player.photo)} alt={player.name + " in Calicut FC colours"} fetchPriority="high" />
        <a href={"/squad/" + player.slug} className="poster-name" aria-label={"View " + player.name + "’s profile"}>
          <span>NO. {player.number} / {roles[player.position]}</span>
          <strong>{player.name} <i aria-hidden="true">↗</i></strong>
        </a>
      </> : <p role="status">Player spotlight awaiting roster updates. <a href="/squad">Explore the squad ↗</a></p>}</div>
      <div className="poster-rail">
        <aside className="honour-ticket" aria-label="Season three league shield">
          <div className="ticket-top"><img src={crest} alt="" width="31" height="39" /><span>SUPER LEAGUE KERALA<br />SEASON 03</span></div>
          <h2>{shield ? <>League shield<br /><em>winners.</em></> : <>Honours<br /><em>archive.</em></>}</h2>
          {shield ? <div className="ticket-result"><span>Calicut FC</span><b>{shield.score.join("–")}</b><span>{shield.opponent}</span></div> : <p>Honours record awaiting updates.</p>}
          <a href="/club">Honours archive <span aria-hidden="true">↗</span></a>
        </aside>
        <div className="poster-picker" role="group" aria-label="Choose a featured player">
          <span>PLAYER SPOTLIGHT</span>
          <div>{featured.map((p, index) => <button key={p.slug} aria-label={"Feature " + p.name} aria-pressed={index === active} title={p.name} onClick={() => setActive(index)}><img src={p.photo ? "/" + p.photo.replace(/^\//, "") : undefined} alt="" /><b>{p.number}</b></button>)}</div>
        </div>
      </div>
    </div>
    {crosshairEnabled && <Crosshair containerRef={heroRef} color="#70ffdc" thickness={1} opacity={0.58} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} showCoordinates targetEffect="lock" targetSelector=".poster-button, .poster-name, .honour-ticket a, .poster-picker button" clickPulse hideCursor={false} style={{ zIndex: 4 }} />}
  </section>;
}
