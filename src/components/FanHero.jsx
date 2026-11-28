import React,{useEffect,useRef,useState} from "react";
import {ArrowUpRight,ArrowDown,Ticket,PenLine,UserRoundPlus,ShoppingBag} from "lucide-react";
import Crosshair from "./Crosshair";
import champions from "../assets/champions.webp";
import "./news-hero.css";
import "./fan-hero.css";

const actions=[
 {icon:UserRoundPlus,label:"Join the Beacons",detail:"Fan & volunteer registration",href:"/fans/register"},
 {icon:Ticket,label:"Matchday tickets",detail:"Explore the booking preview",href:"/tickets"},
 {icon:PenLine,label:"Share your story",detail:"Supporter account & fan blog",href:"/account"},
 {icon:ShoppingBag,label:"Wear our colours",detail:"Explore the club shop",href:"/store"}
];
export function FanHero(){
 const ref=useRef(null);
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");const sync=()=>setEnabled(media.matches&&typeof ResizeObserver==="function");sync();media.addEventListener?.("change",sync);return()=>media.removeEventListener?.("change",sync);},[]);
 return <section ref={ref} className="news-hero fan-hero" aria-labelledby="fan-hero-title">
  <div className="news-hero-field" aria-hidden="true"><div className="news-hero-pitch"/><span>BEACONS</span></div>
  <div className="news-hero-layout fan-hero-layout">
   <div className="news-hero-copy"><span className="news-hero-kicker"><i aria-hidden="true"/> KOZHIKODE / THE SUPPORTERS’ END</span><h1 id="fan-hero-title">The<br/><em>Beacons</em><span>.</span></h1><p>From the terraces at EMS to supporters following from afar. One city, united by football.</p><div className="fan-hero-ctas"><a className="news-hero-action" href="/fans/register">Join the Beacons <ArrowUpRight size={17} aria-hidden="true"/></a><a className="fan-hero-scroll" href="#from-the-stands">From the stands <ArrowDown size={17} aria-hidden="true"/></a></div></div>
   <div className="fan-hero-feature"><span className="fan-hero-number" aria-hidden="true">12</span><div className="fan-hero-photo"><img src={champions} alt="Calicut’s inaugural championship celebration" fetchPriority="high"/><div className="fan-hero-photo-meta"><span>THE CLUB ARCHIVE</span><span>2024 / CHAMPIONS</span></div></div><div className="fan-hero-caption"><div><span>THE TWELFTH PLAYER / THE BEACONS</span><h2>One city.<br/>One heartbeat.</h2></div><img src="/crest.webp" alt="" width="48" height="56"/></div></div>
   <aside className="news-hero-rail fan-hero-rail" aria-label="Supporter quick links"><div className="news-hero-rail-top"><img src="/crest.webp" alt="" width="32" height="38"/><span>CALICUT FC<br/>FAN ZONE</span></div><h2>Your club<span>.</span><br/>Your voice<span>.</span></h2><div className="fan-hero-links">{actions.map(({icon:Icon,label,detail,href})=><a href={href} key={href}><Icon size={20} aria-hidden="true"/><div><strong>{label}</strong><small>{detail}</small></div><ArrowUpRight size={15} aria-hidden="true"/></a>)}</div></aside>
  </div>
  {enabled&&<Crosshair containerRef={ref} color="#70ffdc" thickness={1} opacity={0.45} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} targetEffect="lock" targetSelector=".fan-hero a" hideCursor={false} style={{zIndex:4}}/>}
 </section>;
}
