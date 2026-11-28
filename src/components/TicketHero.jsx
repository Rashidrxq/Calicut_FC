import React,{useEffect,useRef,useState} from "react";
import {ArrowDown,ArrowUpRight,ArrowLeft,Ticket,MapPin,Wallet,ScanLine} from "lucide-react";
import Crosshair from "./Crosshair";
import matchPhoto from "../assets/match.webp";
import "./news-hero.css";
import "./ticket-hero.css";

const labels=["Choose your tickets","Enter your details","Review your order","View demo passes"];
export function TicketHero({step=0}){
 const ref=useRef(null),[enabled,setEnabled]=useState(false);
 useEffect(()=>{const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");const sync=()=>setEnabled(media.matches&&typeof ResizeObserver==="function");sync();media.addEventListener?.("change",sync);return()=>media.removeEventListener?.("change",sync);},[]);
 return <section ref={ref} className="news-hero ticket-hero" aria-labelledby="ticket-hero-title">
  <div className="news-hero-field" aria-hidden="true"><div className="news-hero-pitch"/><span>MATCHDAY</span></div>
  <div className="news-hero-layout ticket-hero-layout">
   <div className="news-hero-copy"><a className="ticket-hero-back" href="/#tickets"><ArrowLeft size={15} aria-hidden="true"/> Back to matchday</a><span className="news-hero-kicker"><i aria-hidden="true"/> CALICUT FC / MATCHDAY</span><h1 id="ticket-hero-title">Match<br/><em>tickets</em><span>.</span></h1><p>Your seat. Your city.<br/>From the first whistle to the final roar.</p><a className="news-hero-action" href="#ticket-booking">{labels[step]||labels[0]} <ArrowDown size={17} aria-hidden="true"/></a></div>
   <div className="ticket-hero-art">
    <span className="ticket-hero-90" aria-hidden="true">90</span>
    <div className="ticket-hero-photo"><img src={matchPhoto} alt="" fetchPriority="high"/><span>CALICUT FC / MATCHDAY</span></div>
    <div className="ticket-hero-pass" aria-label="Illustrative matchday pass, not valid for entry">
     <div className="ticket-hero-pass-main"><div className="ticket-hero-pass-top"><img src="/crest.webp" alt="" width="27" height="32"/><span>THE BEACONS / ADMIT ONE<br/>DESIGN PREVIEW</span></div><h2>Your seat<span>.</span><br/>Your city<span>.</span></h2><div className="ticket-hero-pass-venue"><MapPin size={14} aria-hidden="true"/> EMS Stadium · Kozhikode</div><small>DATE TBC / SECTION TBC</small></div>
     <div className="ticket-hero-stub"><span>ENTRY PASS</span><ScanLine size={40} strokeWidth={1.2} aria-hidden="true"/><b>DEMO<br/>NOT VALID<br/>FOR ENTRY</b></div>
    </div>
   </div>
   <aside className="news-hero-rail ticket-hero-rail" aria-label="Matchday ticket information">
    <div className="news-hero-rail-top"><img src="/crest.webp" alt="" width="32" height="38"/><span>CALICUT FC<br/>TICKET CENTRE</span></div>
    <h2>Be there<span>.</span></h2><p className="ticket-hero-status">Booking preview · Real sales not open</p>
    <div className="ticket-hero-links">
     <a href="#ticket-booking"><Ticket size={20} aria-hidden="true"/><div><strong>Matchday tickets</strong><small>Explore sections and ticket classes</small></div><ArrowDown size={16} aria-hidden="true"/></a>
     <a href="/account/tickets"><Wallet size={20} aria-hidden="true"/><div><strong>My Tickets</strong><small>View saved demo passes</small></div><ArrowUpRight size={16} aria-hidden="true"/></a>
     <a href="/fixtures"><MapPin size={20} aria-hidden="true"/><div><strong>Fixtures & results</strong><small>Check match announcements</small></div><ArrowUpRight size={16} aria-hidden="true"/></a>
    </div>
    <div className="ticket-hero-progress"><span>BOOKING PREVIEW</span><strong>0{step+1} / 04</strong></div>
   </aside>
  </div>
  {enabled&&<Crosshair containerRef={ref} color="#70ffdc" thickness={1} opacity={0.45} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} targetEffect="lock" targetSelector=".ticket-hero a" hideCursor={false} style={{zIndex:4}}/>}
 </section>;
}
