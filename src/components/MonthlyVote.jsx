import React,{useEffect,useRef,useState} from "react";
import {Award,ArrowRight,ArrowUpRight,Check,CalendarDays,LockKeyhole,ShieldCheck,UserRound} from "lucide-react";
import squad from "../../data/squad.json";
import { resolvePublicMediaSrc, useLivePlayers } from "../lib/public-api.js";
import {availableNominees,monthKey,nextMonthStart,readVote,castVote,votePrefix,InvalidSavedVoteError} from "./monthly-vote-model";
import "./monthly-vote.css";

const nominees=availableNominees(squad);
const roles={FWD:"Forward",MID:"Midfielder",GK:"Goalkeeper",DEF:"Defender"};
const monthLabel=month=>new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"Asia/Kolkata"}).format(new Date(month+"-01T00:00:00Z"));
const endLabel=month=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",timeZone:"Asia/Kolkata"}).format(new Date(nextMonthStart(month)-1));

function NomineePortrait({player}){
 const [failed,setFailed]=useState(false);
 return <div className="potm-portrait"><span aria-hidden="true">{String(player.number).padStart(2,"0")}</span>{player.photo&&!failed?<img src={resolvePublicMediaSrc(player.photo)} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<UserRound className="potm-fallback" size={64} aria-hidden="true"/>}</div>;
}
export function MonthlyVote({homepage=false}){
 const liveSquad = useLivePlayers(squad);
 const liveNominees = availableNominees(liveSquad);
 const Heading=homepage?"h2":"h3";
 const [month,setMonth]=useState(""),[vote,setVote]=useState(null),[selected,setSelected]=useState(""),[ready,setReady]=useState(false),[error,setError]=useState("");
 const busy=useRef(false),current=useRef("");
 const glowRef=useRef(null);
 useEffect(()=>{
  const el=glowRef.current;
  if(!homepage||!el)return;
  const media=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame=0,point=null;
  function paint(){
   frame=0;
   if(!point||!media.matches)return;
   const rect=el.getBoundingClientRect();
   if(point.x<rect.left||point.x>rect.right||point.y<rect.top||point.y>rect.bottom){hide();return;}
   el.style.setProperty("--potm-glow-x",(point.x-rect.left-el.clientLeft)+"px");
   el.style.setProperty("--potm-glow-y",(point.y-rect.top-el.clientTop)+"px");
   el.setAttribute("data-cursor-glow","");
  }
  function schedule(){if(!frame&&point)frame=window.requestAnimationFrame(paint);}
  function move(e){
   if(!media.matches||e.pointerType==="touch"){hide();return;}
   point={x:e.clientX,y:e.clientY};schedule();
  }
  function hide(){
   point=null;if(frame)window.cancelAnimationFrame(frame);frame=0;
   el.removeAttribute("data-cursor-glow");
  }
  function preference(){if(!media.matches)hide();}
  el.addEventListener("pointermove",move,{passive:true});
  el.addEventListener("pointerleave",hide);
  el.addEventListener("pointercancel",hide);
  window.addEventListener("blur",hide);
  window.addEventListener("scroll",schedule,{passive:true,capture:true});
  window.addEventListener("resize",schedule,{passive:true});
  media.addEventListener?.("change",preference);
  return()=>{
   hide();el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",hide);el.removeEventListener("pointercancel",hide);
   window.removeEventListener("blur",hide);window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);media.removeEventListener?.("change",preference);
   el.style.removeProperty("--potm-glow-x");el.style.removeProperty("--potm-glow-y");
  };
 },[homepage]);

 useEffect(()=>{
  if(!nominees.length)return;
  function sync(){
   const next=monthKey();
   if(current.current!==next){current.current=next;setMonth(next);setSelected("");setError("");}
   try{setVote(readVote(window.localStorage,next));setReady(true);}catch(e){setVote(null);setReady(false);setError(e instanceof InvalidSavedVoteError?"Saved vote data is invalid. Clear this site’s stored vote to use the demo again.":"Local storage is unavailable. Voting preview cannot be saved.");}
  }
  function onStorage(e){if(e.key===null||e.key.startsWith(votePrefix))sync();}
  sync();const timer=window.setInterval(sync,30000);
  window.addEventListener("storage",onStorage);window.addEventListener("focus",sync);
  return()=>{window.clearInterval(timer);window.removeEventListener("storage",onStorage);window.removeEventListener("focus",sync);};
 },[]);
 function confirm(e){
  e.preventDefault();if(!liveNominees.length||!ready||vote||!selected||busy.current)return;
  busy.current=true;
  try{
   const result=castVote(window.localStorage,month,selected);
   if(result.vote){setVote(result.vote);setSelected("");setError("");}
   else if(result.reason==="expired"){const next=monthKey();current.current=next;setMonth(next);setSelected("");setVote(readVote(window.localStorage,next));setError("A new month has started. Select your nominee again.");}
   else {setError("Your vote could not be saved. Please try again.");}
  }catch{setError("Local storage is unavailable. Your vote has not been saved.");}
  finally{busy.current=false;}
 }
 const winner=liveNominees.find(p=>p.slug===vote);
 return <section ref={glowRef} className={"potm"+(homepage?" potm-compact":"")} aria-labelledby="potm-title">
  <div className="potm-heading-group"><div className="potm-mast"><div className="potm-mast-copy"><span>THE BEACONS / FAN AWARDS</span><Heading id="potm-title">Player of{homepage?" ":<br/>}the <em>month.</em></Heading><p>{homepage?"Four nominees. One vote. Your choice.":"Your voice. Your choice. Celebrate the player who stood out."}</p></div>{!homepage&&<div className="potm-medallion" aria-hidden="true"><Award size={68} strokeWidth={1.25}/><span>FAN'S<br/>CHOICE</span></div>}</div>
  <div className="potm-period"><div><CalendarDays size={19} aria-hidden="true"/><div><strong>{month?monthLabel(month):"Monthly voting"}</strong><small>{month?"Closes "+endLabel(month)+", 23:59 IST":"Loading voting period…"}</small></div></div><span className="potm-period-state">{winner?<Check size={16}/>:<LockKeyhole size={16}/>} {!liveNominees.length?"Shortlist unavailable":winner?"Vote recorded":ready?"Demo voting open":"Checking availability"}</span></div></div>
  {!homepage&&<p className="potm-notice">Demo shortlist — four illustrative nominees from the existing squad, not an official award shortlist. One vote per calendar month on this browser. No real poll or public results.</p>}
  {!liveNominees.length?<p role="status">Voting preview awaiting nominee updates.</p>:<form onSubmit={confirm}>
   <fieldset className="potm-fieldset" disabled={!ready||!!vote}><legend>Choose your player</legend><div className="potm-grid">
    {liveNominees.map((p,index)=><label key={p.slug} className={"potm-card potm-card-"+index} data-selected={selected===p.slug||vote===p.slug?"":undefined}>
      <input className="potm-radio" type="radio" name="potm-nominee" value={p.slug} checked={(vote||selected)===p.slug} onChange={()=>{setSelected(p.slug);setError("");}} aria-label={"Vote for "+p.name}/>
      <NomineePortrait player={p}/>{homepage&&<span className="potm-ballot-index" aria-hidden="true">0{index+1} / 04</span>}
      <span className="potm-choice-mark" aria-hidden="true">{(selected===p.slug||vote===p.slug)&&<Check size={18}/>}</span>
      <div className="potm-player-meta"><span>#{p.number} / {roles[p.position]}</span><strong>{p.name}</strong><small>{vote===p.slug?"Your vote":vote?"Voting complete":selected===p.slug?"Selected":"Select player"}</small></div>
    </label>)}
   </div></fieldset>
   {winner?<div className="potm-receipt" role="status"><Check size={25} aria-hidden="true"/><div><strong>{homepage?"Your vote: "+winner.name:"Thank you, Beacon!"}</strong><p>{homepage?"Saved for "+monthLabel(month)+". Vote again next month.":"Your demo vote for "+winner.name+" is saved for "+monthLabel(month)+". You can vote again next month."}</p><a href={"/squad/"+winner.slug}>View player profile <ArrowUpRight size={15}/></a></div></div>:<div className="potm-confirm"><span>{selected?"Selected: "+nominees.find(p=>p.slug===selected)?.name:"Select one of the four nominees."}</span><button type="submit" disabled={!ready||!selected||!!vote}>Confirm vote <ArrowRight size={19}/></button></div>}
   {error&&<p className="supporter-error" role="alert">{error}</p>}
  </form>}
  <div className="potm-footer">{homepage&&<a className="potm-account-link" href="/account">Supporter dashboard <ArrowUpRight size={16} aria-hidden="true"/></a>}
  {homepage?<details className="potm-disclosure"><summary>About this demo poll</summary><p>Only the selected player and month are stored locally. No account data, real votes or public results. Browser storage can be cleared or edited; account-level enforcement requires a backend. The illustrative shortlist repeats each month until configured.</p></details>:<div className="potm-privacy"><ShieldCheck size={17} aria-hidden="true"/><span>Only the selected player and month are stored locally. No account data is saved. Browser storage can be cleared or edited; real account-level vote enforcement will require a backend. The demo shortlist repeats each month until configured.</span></div>}</div>
 </section>;
}
