import React,{useState} from "react";
import {ArrowLeft,ArrowUpRight,Info} from "lucide-react";
import squad from "../../data/squad.json";
import fixtures from "../../data/fixtures.json";
import { resolvePublicMediaSrc, useLiveFixtures, useLivePlayers } from "../lib/public-api.js";
import {availableLineup} from "./matchday-lineup-model";
import "./matchday-lineup.css";
const lineup=availableLineup(squad);
const {starters,bench}=lineup||{starters:[],bench:[]};
const previewFixture=fixtures.upcoming.find(game=>game.opponent==="Thiruvananthapuram Kombans FC");
const href=p=>"/squad/"+p.slug;
function Portrait({player}){
 const [failed,setFailed]=useState(false);
 return player.photo&&!failed?<img src={resolvePublicMediaSrc(player.photo)} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<svg className="lineup-shirt" viewBox="0 0 110 120" aria-hidden="true"><path d="M34 14 12 24 2 48l23 13 8-15v65h44V46l8 15 23-13-10-24-22-10Q55 36 34 14Z" fill="#086c70" stroke="#78e3cf" strokeWidth="2"/><path d="M37 17Q55 35 73 17" fill="none" stroke="#f0faf6" strokeWidth="4"/><text x="55" y="75" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="800">{player.number}</text></svg>;
}
function PlayerTile({slot,index}){
 const p=slot.player;
 return <a href={href(p)} className={"lineup-tile lineup-tile-"+(index%3)} aria-label={"Number "+p.number+", "+p.name+", "+slot.role+", player profile"}>
  <span className="lineup-tile-number" aria-hidden="true">{String(p.number).padStart(2,"0")}</span><span className="lineup-role">{slot.role}</span><div className="lineup-portrait"><Portrait player={p}/></div>
  <div className="lineup-tile-name"><span>{p.name}</span><ArrowUpRight size={16} aria-hidden="true"/></div>
 </a>;
}
function TacticalPitch(){
 return <div className="lineup-pitch-card">
  <div className="lineup-pitch-head"><div><span>TACTICAL BOARD / EXAMPLE</span><h3>4–3–3</h3></div><small>Attack direction ↑</small></div>
  <div className="lineup-pitch" aria-label="Illustrative 4–3–3 formation; select a player number to view their profile">
   <svg viewBox="0 0 100 140" preserveAspectRatio="none" className="lineup-pitch-lines" aria-hidden="true"><defs><pattern id="lineup-grass" width="100" height="28" patternUnits="userSpaceOnUse"><rect width="100" height="14" fill="#ffffff08"/></pattern></defs><rect width="100" height="140" fill="url(#lineup-grass)"/><g fill="none" stroke="#dcf4e1" strokeOpacity=".65" strokeWidth=".45"><rect x="3" y="3" width="94" height="134"/><path d="M3 70H97"/><circle cx="50" cy="70" r="12"/><rect x="21" y="3" width="58" height="22"/><rect x="21" y="115" width="58" height="22"/><rect x="35" y="3" width="30" height="8"/><rect x="35" y="129" width="30" height="8"/><path d="M42 3V.5H58V3M42 137V139.5H58V137M40 25Q50 36 60 25M40 115Q50 104 60 115"/></g><g fill="#dcf4e1"><circle cx="50" cy="70" r=".65"/><circle cx="50" cy="18" r=".65"/><circle cx="50" cy="122" r=".65"/></g></svg>
   {starters.map(slot=><a key={slot.slug} className="lineup-pitch-marker" href={href(slot.player)} style={{left:slot.x+"%",top:slot.y+"%"}} aria-label={slot.role+", number "+slot.player.number+", "+slot.player.name} title={slot.player.name}><b>{slot.player.number}</b><span>{slot.label}</span><small>{slot.role}</small></a>)}
  </div>
  <p>Positions are illustrative tactical assignments, not verified match positions.</p>
 </div>;
}
export function MatchdayLineup(){
 return <div className="matchday-lineup">
  <div className="wrap lineup-shell">
   <div className="lineup-top"><a href="/#next-fixture"><ArrowLeft size={17}/> Next fixture</a><a href="/squad">Full first team <ArrowUpRight size={17}/></a></div>
   <header className="lineup-heading"><div><span>CALICUT FC / THE BEACONS</span><h1>Starting<br/><em>line-up.</em></h1></div><div className="lineup-heading-opponent"><img src="/crest.webp" width="58" height="68" alt=""/><span>MATCHDAY CONCEPT<br/>{fixtures.season}</span>{previewFixture&&<strong>vs {previewFixture.opponent}</strong>}</div></header>
   <div className="lineup-notice"><Info size={19}/><div><strong>Illustrative XI — not the official matchday team.</strong><p>The official starting lineup and substitutes are awaiting confirmation. This sample uses the existing squad roster and an example 4–3–3 formation.</p></div></div>
   {!lineup?<section className="lineup-notice" role="status"><div><strong>Line-up preview awaiting roster updates.</strong><p><a href="/squad">Explore the current squad ↗</a></p></div></section>:<><section className="lineup-poster" aria-label="Example starting eleven and substitutes"><div className="lineup-poster-head"><span>STARTING XI / 4–3–3</span><span>ONE GAME. ONE CITY.</span></div><div className="lineup-mosaic">{starters.map((slot,i)=><PlayerTile key={slot.slug} slot={slot} index={i}/>)}<div className="lineup-bench-tile"><span>THE SQUAD / EXAMPLE</span><h2>Subs.</h2><ul>{bench.map(p=><li key={p.slug}><a href={href(p)}><b>{String(p.number).padStart(2,"0")}</b><span>{p.name}</span></a></li>)}</ul></div></div><div className="lineup-poster-foot"><span>KOZHIKODE / THE SUPPORTERS’ END</span><span>LINEUP PREVIEW</span></div></section>
   <section className="lineup-tactics" aria-labelledby="lineup-tactics-title"><div className="lineup-tactics-head"><div><span>THE GAME PLAN / 01</span><h2 id="lineup-tactics-title">On the pitch<span>.</span></h2></div><p>Tap a shirt number to explore the player's profile.</p></div><div className="lineup-tactics-grid"><TacticalPitch/><aside className="lineup-roles"><h3>Formation breakdown</h3>{[["GK","Goalkeeper"],["DEF","Defenders"],["MID","Midfielders"],["FWD","Forwards"]].map(([id,label])=><div key={id}><h4>{label}</h4>{starters.filter(s=>s.group===id).map(s=><a key={s.slug} href={href(s.player)}><b>{s.player.number}</b><span>{s.player.name}<small>{s.role}</small></span><ArrowUpRight size={15}/></a>)}</div>)}</aside></div></section>
   <p className="lineup-credit">Player portraits and shirt numbers: existing club roster assets. Unavailable portraits use illustrated shirt placeholders.</p></>}
  </div>
 </div>;
}
