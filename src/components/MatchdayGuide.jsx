import React from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { useLiveSettings } from "../lib/public-api.js";
import "./matchday-guide.css";

const entrances = [
  {
    name: "Aster Gallery",
    road: "Rajaji Road",
    map: "aster-gallery.webp",
    gates: [
      ["Aster Upper Gallery", "Gates 19 / 27"],
      ["Aster Lower Gallery", "Gates 13 / 16 / 23"],
      ["Away fans", "Gate 9"],
    ],
  },
  {
    name: "Futurepoint stands",
    road: "Indoor Stadium Road",
    map: "futurepoint.webp",
    gates: [
      ["Futurepoint Family & Friends’ Stand", "Gate 03"],
      ["Futurepoint Students’ Stand", "Gate 07"],
    ],
  },
];

function StandGuide({ stand, overrideUrl }) {
  const mapUrl = overrideUrl || ("/matchday/" + stand.map);
  return (
    <details className="ems-stand">
      <summary>
        <span><strong>{stand.name}</strong><small>Via {stand.road}</small></span>
        <ChevronDown size={21} aria-hidden="true" />
      </summary>
      <dl>{stand.gates.map(([name, gates]) => (
        <div key={name}><dt>{name}</dt><dd>{gates}</dd></div>
      ))}</dl>
      <a className="ems-map" href={mapUrl} aria-label={'Open full-size stand map for ' + stand.name}>
        <img src={mapUrl} width="1120" height="1400" loading="lazy" alt={stand.name + " seating plan at EMS Stadium"} />
        <span>Open full-size map <span aria-hidden="true">↗</span></span>
      </a>
    </details>
  );
}

export function MatchdayGuide() {
  const settings = useLiveSettings();
  const standImages = settings?.supporters?.standImages || {};
  const crestUrl = settings?.["club-info"]?.crestUrl || "/crest.webp";
  return (
    <section className="ems-guide" id="matchday-guide" aria-labelledby="ems-title">
      <div className="wrap ems-layout">
        <header className="ems-cover">
          <img className="ems-photo" src={standImages.beacons || "/matchday/beacons.webp"} width="900" height="546" loading="lazy" alt="Calicut supporters in teal and navy outside EMS Stadium" />
          <div className="ems-cover-copy">
            <img src={crestUrl} width="45" height="54" alt="" />
            <p><MapPin size={15} aria-hidden="true" /> Kozhikode</p>
            <h2 id="ems-title">Matchday <br />at EMS<span>.</span></h2>
          </div>
        </header>
        <div className="ems-directions">
          <p className="ems-caption">Calicut FC v Thrissur Magic FC · <time dateTime="2026-11-22">22 Nov 2026</time></p>
          <h3>Find your gate</h3>
          <p>Check the stand and gate on your ticket, take the road listed for your stand and arrive early to settle in before kickoff.</p>
          {entrances.map(stand => (
            <StandGuide
              key={stand.name}
              stand={stand}
              overrideUrl={stand.map === "aster-gallery.webp" ? standImages.asterGallery : standImages.futurepoint}
            />
          ))}
          <p className="ems-note">These maps cover the Thrissur match. For another fixture, follow the entry details on your ticket.</p>
        </div>
      </div>
    </section>
  );
}
