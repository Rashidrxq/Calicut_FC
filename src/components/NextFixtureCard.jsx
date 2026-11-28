import React,{useEffect,useState} from "react";
import {ArrowUpRight,ArrowRight,CalendarDays,Clock,MapPin,Ticket,Users} from "lucide-react";
import {nextFixture,kickoffCountdown} from "./next-fixture-model";
import "./next-fixture.css";
const marks={"Calicut FC":"crest.webp","Forca Kochi FC":"kochi.webp","Kannur Warriors FC":"opponents/kannur.webp","Thiruvananthapuram Kombans FC":"opponents/kombans.webp","Thrissur Magic FC":"opponents/thrissur.webp","Malappuram FC":"opponents/malappuram.webp"};
const compact={"Calicut FC":"CFC","Forca Kochi FC":"FKC","Kannur Warriors FC":"KWF","Thiruvananthapuram Kombans FC":"TKF","Thrissur Magic FC":"TMF","Malappuram FC":"MFC"};
const dateFormat=new Intl.DateTimeFormat("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"});
const timeFormat=new Intl.DateTimeFormat("en-IN",{hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"});
function Team({name,side}){
 return <div className={"nf-team nf-team-"+side}>
  <span className="nf-team-code" aria-hidden="true">{compact[name]||"TBC"}</span>
  <div className="nf-crest-ring">{marks[name]?<img src={"/"+marks[name]} width="112" height="112" alt="" loading="lazy"/>:<span aria-hidden="true">?</span>}</div>
  <span className="nf-team-name">{name||"Opponent TBC"}</span>
 </div>;
}
export function NextFixtureCard({upcoming,season}){
 const [now,setNow]=useState(()=>Number(import.meta.env.VITE_BUILD_TIME||0));
 useEffect(()=>{const update=()=>setNow(Date.now());update();const timer=setInterval(update,30000);return()=>clearInterval(timer);},[]);
 const game=nextFixture(upcoming,now);
 const countdown=game&&kickoffCountdown(game.kickoff,now);
 const date=game?.kickoff?new Date(game.kickoff):null;
 return <section className="nf-section" aria-labelledby="nf-title" id="next-fixture">
  <header className="nf-header"><div><span className="nf-eyebrow">MATCH CENTRE / {season}</span><h2 id="nf-title">Next up<span>.</span></h2></div><a href="/fixtures">All fixtures <ArrowUpRight size={17} aria-hidden="true"/></a></header>
  <div className="nf-shell">
   <div className="nf-poster">
    <div className="nf-poster-grid" aria-hidden="true"/>
    <div className="nf-field" aria-hidden="true"><span/><i/><b/></div>
    <div className="nf-poster-top"><span>SUPER LEAGUE KERALA</span><span>{game?.stage||"NEXT MATCH"}</span></div>
    <div className="nf-watermark" aria-hidden="true">MATCHDAY</div>
    {game?<div className="nf-match"><Team name="Calicut FC" side="club"/><div className="nf-versus"><span>THE NEXT<br/>CHAPTER</span><b>VS</b><span>ONE GAME.<br/>ONE CITY.</span></div><Team name={game.opponent} side="opponent"/></div>:<div className="nf-await"><Team name="Calicut FC" side="club"/><h3>The next chapter awaits.</h3><p>Awaiting the next fixture announcement.</p></div>}
    <div className="nf-poster-bottom"><span>THE BEACONS / KOZHIKODE</span><span>90 MINUTES. ONE CITY.</span></div>
   </div>
   <aside className="nf-details" aria-label="Next fixture details">
    <div className="nf-detail-status"><i aria-hidden="true"/>{date?"UPCOMING FIXTURE":"SCHEDULE AWAITING CONFIRMATION"}</div>
    <h3>{game?.stage||"Matchday awaits."}</h3>
    <p className="nf-detail-intro">The next chapter of our season starts here.</p>
    <dl><div><CalendarDays size={19} aria-hidden="true"/><div><dt>Match date</dt><dd>{date?<time dateTime={game.kickoff}>{dateFormat.format(date)}</time>:"To be confirmed"}</dd></div></div><div><Clock size={19} aria-hidden="true"/><div><dt>Kickoff</dt><dd>{date?timeFormat.format(date)+" IST":"To be confirmed"}</dd></div></div><div><MapPin size={19} aria-hidden="true"/><div><dt>Venue</dt><dd>{game?.venue||"To be confirmed"}</dd></div></div></dl>
    {countdown?<div className="nf-countdown" aria-label={countdown.days+" days "+countdown.hours+" hours "+countdown.minutes+" minutes until kickoff"}>{[["days","DAYS"],["hours","HRS"],["minutes","MIN"]].map(([key,label])=><div key={key}><b>{String(countdown[key]).padStart(2,"0")}</b><small>{label}</small></div>)}</div>:<p className="nf-tbc">Kickoff countdown appears when the match time is confirmed.</p>}
    <a className="nf-action" href="/tickets"><Ticket size={19} aria-hidden="true"/> Explore ticket preview <ArrowRight size={18} aria-hidden="true"/></a>
    <small className="nf-ticket-note">Real ticket sales are not open.</small>
   </aside>
  </div>
  <div className="nf-links"><a href="/squad/matchday"><Users size={18} aria-hidden="true"/><span>Meet the squad</span><ArrowUpRight size={16} aria-hidden="true"/></a><a href="/fixtures"><CalendarDays size={18} aria-hidden="true"/><span>Fixtures & results</span><ArrowUpRight size={16} aria-hidden="true"/></a><a href="/fans"><span className="nf-mini-mark" aria-hidden="true">CFC</span><span>The Beacons</span><ArrowUpRight size={16} aria-hidden="true"/></a></div>
 </section>;
}
