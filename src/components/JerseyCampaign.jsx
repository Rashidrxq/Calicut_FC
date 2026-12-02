import React,{useEffect,useRef} from "react";
import {ArrowUpRight} from "lucide-react";
import "./jersey-campaign.css";
const players=[{name:"Emil Benny",slug:"emil-benny",side:"left"},{name:"Alexis Sosa",slug:"alexis-sosa",side:"right"},{name:"Maximiliano Urruti",slug:"maximiliano-urruti",side:"centre"}];
export function JerseyCampaign(){
 const ref=useRef(null);
 useEffect(()=>{const el=ref.current;if(!el||typeof IntersectionObserver!=="function"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){el.classList.add("jc-entered");observer.disconnect()}},{threshold:.15});observer.observe(el);return()=>observer.disconnect()},[]);
 return <section ref={ref} className="jersey-campaign" id="home-kit" aria-labelledby="jc-heading"><div className="jc-frame"><div className="jc-panel"><div className="jc-type" aria-hidden="true">{Array.from({length:5},(_,i)=><span key={i}>HOME SHIRT</span>)}</div><div className="jc-year" aria-hidden="true">2026<br/>2027</div><img className="jc-crest" src="/crest.webp" width="72" height="85" loading="lazy" decoding="async" alt="Calicut FC crest"/><div className="jc-players">{players.map(p=><img key={p.slug} className={"jc-player jc-"+p.side} src={"/players/"+p.slug+".webp"} alt={p.name+" wearing Calicut FC colours"} loading="lazy" decoding="async"/>)}</div><div className="jc-copy"><span className="jc-kicker">CALICUT FC / SEASON 03</span><h2 id="jc-heading">HOME<br className="jc-break"/> SHIRT<span>.</span></h2><p>Wear your city.</p><a href="/store">Explore the kit <ArrowUpRight size={18} aria-hidden="true"/></a></div></div><div className="jc-caption"><span>KOZHIKODE, KERALA</span><span>OUR CITY. OUR COLOURS.</span></div></div></section>
}
