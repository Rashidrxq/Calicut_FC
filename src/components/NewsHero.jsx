import React, { useRef, useState } from "react";
import {ArrowUpRight,ArrowDown,ArrowLeft,ArrowRight} from "lucide-react";
import Crosshair from "./Crosshair";
import { useCrosshairEnabled } from "../hooks/useCrosshairEnabled.js";
import "./news-hero.css";

import { articleHref, dateLabel } from "../lib/editorial-format.js";
export function NewsHero({articles,cover}){
 const stories=[...articles].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 const [active,setActive]=useState(0);
 const ref=useRef(null);
 const crosshairEnabled=useCrosshairEnabled();
 const current=stories.length ? active % stories.length : 0;
 const story=stories[current];
 const move=delta=>{if(stories.length>1)setActive(i=>(i+delta+stories.length)%stories.length);};
 return <section className="news-hero" ref={ref} aria-labelledby="news-hero-title">
  <div className="news-hero-field" aria-hidden="true"><div className="news-hero-pitch"/><span>NEWSROOM</span></div>
  <div className="news-hero-layout">
   <div className="news-hero-copy"><span className="news-hero-kicker"><i aria-hidden="true"/> KOZHIKODE / THE NEWSROOM</span><h1 id="news-hero-title">Club<br/><em>dispatch</em><span>.</span></h1><p>Every match. Every moment.<br/>Stories from the heart of Calicut.</p><a className="news-hero-action" href="#all-news">Explore all stories <ArrowDown size={17} aria-hidden="true"/></a></div>
   {story&&<div className="news-hero-feature" aria-live="polite" aria-atomic="true">
     <span className="news-hero-feature-index" aria-hidden="true">{String(current+1).padStart(2,"0")}</span>
     <div className="news-hero-image" key={story.title}>{cover(story)&&<img src={cover(story)} alt="" fetchPriority={current===0?"high":"auto"}/>}<div className="news-hero-image-label"><span>{story.category}</span><time dateTime={story.date}>{dateLabel(story.date)}</time></div></div>
     <a className="news-hero-headline" href={articleHref(story)}><div><span>FEATURED / {story.source}</span><h2>{story.title}</h2></div><ArrowUpRight size={25} aria-hidden="true"/></a>
   </div>}
   <aside className="news-hero-rail" aria-label="Featured stories">
     <div className="news-hero-rail-top"><img src="/crest.webp" width="32" height="38" alt=""/><span>CALICUT FC<br/>CLUB DISPATCH</span></div>
     <h2>In focus<span>.</span></h2>{!stories.length&&<p role="status">Club stories awaiting updates.</p>}
     {stories.length>0&&<><div className="news-hero-stories" role="group" aria-label="Select a featured story">{stories.map((item,index)=><button type="button" key={item.title} aria-pressed={index===current} onClick={()=>setActive(index)}><span>{String(index+1).padStart(2,"0")}</span><div><small>{item.category}</small><strong>{item.title}</strong></div></button>)}</div><div className="news-hero-controls"><span>{String(current+1).padStart(2,"0")} / {String(stories.length).padStart(2,"0")}</span><button type="button" aria-label="Previous featured story" onClick={()=>move(-1)}><ArrowLeft size={18}/></button><button type="button" aria-label="Next featured story" onClick={()=>move(1)}><ArrowRight size={18}/></button></div></>}
   </aside>
  </div>
  {crosshairEnabled&&<Crosshair containerRef={ref} color="#70ffdc" thickness={1} opacity={0.45} lineStyle="solid" gap={10} fade={0.75} smoothing={0.35} targetEffect="lock" targetSelector=".news-hero-action, .news-hero-headline, .news-hero-stories button, .news-hero-controls button" hideCursor={false} style={{zIndex:4}}/>}
 </section>;
}
