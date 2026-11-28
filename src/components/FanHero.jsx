import React,{useEffect,useRef,useState} from "react";
import {ArrowUpRight,ArrowDown,Ticket,PenLine,UserRoundPlus,ShoppingBag} from "lucide-react";
import Crosshair from "./Crosshair";
import champions from "../assets/champions.webp";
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
 useEffect(()=>{
  const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const sync=()=>setEnabled(media.matches&&typeof ResizeObserver==="function");
  sync();media.addEventListener?.("change",sync);
  return()=>media.removeEventListener?.("change",sync);
 },[]);
 return <section ref={ref} className="fan-hero" aria-labelledby="fan-hero-title">
  <div className="fan-terrace-stage">
   <figure className="fan-terrace-photo">
    <img src={champions} alt="Calicut’s inaugural championship celebration" fetchPriority="high"/>
    <figcaption>01 / CLUB ARCHIVE <span>2024 — CHAMPIONS</span></figcaption>
   </figure>
   <div className="fan-terrace-inner">
    <div className="fan-terrace-top"><span><i aria-hidden="true"/> CALICUT FC / FAN ZONE</span><span>KOZHIKODE · KERALA</span></div>
    <div className="fan-terrace-copy">
     <p className="fan-terrace-kicker">THE SUPPORTERS’ END</p>
     <h1 id="fan-hero-title"><span>The</span><em>Beacons.</em></h1>
     <p className="fan-terrace-intro">From the terraces at EMS to wherever football takes us. One city. One heartbeat.</p>
     <div className="fan-terrace-actions"><a className="fan-terrace-join" href="/fans/register">Join the Beacons <ArrowUpRight size={19} aria-hidden="true"/></a><a className="fan-terrace-scroll" href="#from-the-stands">From the stands <ArrowDown size={17} aria-hidden="true"/></a></div>
    </div>
    <div className="fan-terrace-stamp" aria-hidden="true"><img src="/crest.webp" alt="" width="39" height="46"/><b>12</b><span>THE TWELFTH<br/>PLAYER</span></div>
    <div className="fan-terrace-foot"><span>BUILT BY PASSION. UNITED BY FOOTBALL.</span><span>THE BEACONS / CFC</span></div>
   </div>
  </div>
  <div className="fan-terrace-links" aria-label="Supporter quick links">
   {actions.map(({icon:Icon,label,detail,href},index)=><a key={href} href={href}><span className="fan-terrace-link-number">0{index+1}</span><Icon className="fan-terrace-link-icon" size={22} aria-hidden="true"/><div><strong>{label}</strong><small>{detail}</small></div><ArrowUpRight className="fan-terrace-link-arrow" size={19} aria-hidden="true"/></a>)}
  </div>
  {enabled&&<Crosshair containerRef={ref} color="#70ffdc" thickness={1} opacity={0.40} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} targetEffect="lock" targetSelector=".fan-hero a" hideCursor={false} style={{zIndex:4}}/>}
 </section>;
}
