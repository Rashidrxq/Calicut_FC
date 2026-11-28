import React,{useEffect,useRef,useState} from "react";
import Crosshair from "./Crosshair";
import {ArrowUpRight,ArrowDown,MapPin,Ticket,CalendarDays,Trophy} from "lucide-react";
import matchPhoto from "../assets/match.webp";
import champions from "../assets/champions.webp";
import {StadiumGlobe} from "./StadiumGlobe";
import "./stadium-page.css";

const maps="https://www.google.com/maps/search/?api=1&query=11.25644%2C75.78562";
const directions="https://www.google.com/maps/dir/?api=1&destination=11.25644%2C75.78562";
export function StadiumPage(){
 const heroRef=useRef(null);
 const [crosshairEnabled,setCrosshairEnabled]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const sync=()=>setCrosshairEnabled(media.matches&&typeof ResizeObserver==="function");
  sync();media.addEventListener?.("change",sync);
  return()=>media.removeEventListener?.("change",sync);
 },[]);
 return <div className="stadium-page">
  <section ref={heroRef} className="stadium-hero" aria-labelledby="stadium-title">
   <div className="stadium-hero-photo" aria-hidden="true"><img src={matchPhoto} alt="" fetchPriority="high"/></div><div className="stadium-hero-grid" aria-hidden="true"/>
   <div className="stadium-hero-layout"><div className="stadium-hero-copy"><a className="stadium-back" href="/club">THE CLUB / OUR STADIUM</a><p className="stadium-eyebrow"><i/> KOZHIKODE, KERALA</p><h1 id="stadium-title">Our<br/><em>home.</em></h1><p className="stadium-hero-intro">EMS Corporation Stadium.<br/>Where the city comes together.</p><a className="stadium-primary" href="#stadium-location">Explore our home <ArrowDown size={18}/></a></div>
    <div className="stadium-hero-centre"><span className="stadium-watermark" aria-hidden="true">EMS</span><div className="stadium-pitch-art" aria-hidden="true"><svg viewBox="0 0 240 150"><g stroke="currentColor" fill="none" strokeWidth="1.3"><rect x="6" y="6" width="228" height="138"/><path d="M120 6V144"/><circle cx="120" cy="75" r="22"/><rect x="6" y="40" width="39" height="70"/><rect x="195" y="40" width="39" height="70"/><rect x="6" y="59" width="13" height="32"/><rect x="221" y="59" width="13" height="32"/></g></svg></div><div className="stadium-hero-label"><MapPin size={20}/><div><small>THE HOME OF THE BEACONS</small><strong>EMS Corporation Stadium</strong></div></div></div>
    <aside className="stadium-hero-rail"><div className="stadium-rail-brand"><img src="/crest.webp" width="32" height="39" alt=""/><span>CALICUT FC<br/>MATCHDAY GUIDE</span></div><h2>Feel the<br/><em>roar.</em></h2><a href="/tickets"><Ticket size={19}/><span>Ticket preview</span><ArrowUpRight size={16}/></a><a href="/fixtures"><CalendarDays size={19}/><span>Fixtures & results</span><ArrowUpRight size={16}/></a><a href={directions}><MapPin size={19}/><span>Get directions</span><ArrowUpRight size={16}/></a></aside>
   </div>
   {crosshairEnabled&&<Crosshair containerRef={heroRef} color="#70ffdc" thickness={1} opacity={0.58} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} showCoordinates targetEffect="lock" targetSelector=".stadium-back, .stadium-hero .stadium-primary, .stadium-hero-rail a" clickPulse hideCursor={false} style={{zIndex:4}}/>}
  </section>
  <section id="stadium-location" className="wrap block stadium-location" aria-labelledby="stadium-location-title">
   <div className="stadium-location-panel"><div className="stadium-location-copy"><span>01 / FIND OUR HOME</span><h2 id="stadium-location-title">From the world.<br/><em>To Kozhikode.</em></h2><p>Find EMS Corporation Stadium on the Malabar Coast of India. Explore the globe, then open the map for street-level navigation.</p><div className="stadium-address"><MapPin size={22}/><div><strong>EMS Corporation Stadium</strong><p>Rajaji Road, Tazhekkod, Kozhikode<br/>Kerala 673004, India</p></div></div><a className="stadium-primary" href={directions}>Get directions <ArrowUpRight size={18}/></a><a className="stadium-map-link" href={maps}>Open stadium map <ArrowUpRight size={15}/></a><small className="stadium-source">Location: <a href="https://www.openstreetmap.org/way/516391234">OpenStreetMap contributors</a>. Globe land data: <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth (public domain)</a>. Globe is a geographic overview, not a street map.</small></div><StadiumGlobe/></div>
  </section>
  <section className="wrap block stadium-memory"><img src={champions} alt="Calicut’s inaugural championship celebration" loading="lazy"/><div><span className="kicker">02 / THE HONOURS ARCHIVE</span><Trophy size={26} aria-hidden="true"/><h2>History made at home<span>.</span></h2><p>In November 2024, Calicut won its inaugural Super League Kerala championship at home. Discover the story behind the first title.</p><a className="button" href="/club/honours">Explore honours ↗</a></div></section>
  <section className="wrap block stadium-visit"><div className="sectionhead"><div><span className="kicker">03 / MATCHDAY</span><h2>Plan your visit<span>.</span></h2></div></div><div className="stadium-visit-links"><a href="/fixtures"><CalendarDays size={24}/><div><strong>Check the fixture</strong><p>Confirm kickoff, opponent and venue before travelling.</p></div><ArrowUpRight size={19}/></a><a href="/tickets"><Ticket size={24}/><div><strong>Explore ticketing</strong><p>View the independent booking preview; real sales are not open here.</p></div><ArrowUpRight size={19}/></a><a href="https://www.superleaguekerala.com/"><MapPin size={24}/><div><strong>Official league updates</strong><p>Check matchday announcements and ticket information.</p></div><ArrowUpRight size={19}/></a></div></section>
 </div>;
}
