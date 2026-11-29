import React from "react";
import {Award,ArrowUpRight,Check,CalendarDays,LockKeyhole,ShieldCheck} from "lucide-react";
import {nextMonthStart} from "./monthly-vote-model";
import {useVoteCursorGlow} from "./useVoteCursorGlow";
import {useMonthlyVote} from "./useMonthlyVote";
import {MonthlyVoteBallot} from "./MonthlyVoteBallot";
import "./monthly-vote.css";

const monthLabel=month=>new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"Asia/Kolkata"}).format(new Date(month+"-01T00:00:00Z"));
const endLabel=month=>new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",timeZone:"Asia/Kolkata"}).format(new Date(nextMonthStart(month)-1));

export function MonthlyVote({homepage=false}){
 const Heading=homepage?"h2":"h3";
 const glowRef=useVoteCursorGlow(homepage);
 const {nominees,month,vote,selected,ready,error,winner,confirm,chooseNominee}=useMonthlyVote();
 return <section ref={glowRef} className={"potm"+(homepage?" potm-compact":"")} aria-labelledby="potm-title">
  <div className="potm-heading-group"><div className="potm-mast"><div className="potm-mast-copy"><span>THE BEACONS / FAN AWARDS</span><Heading id="potm-title">Player of{homepage?" ":<br/>}the <em>month.</em></Heading><p>{homepage?"Four nominees. One vote. Your choice.":"Your voice. Your choice. Celebrate the player who stood out."}</p></div>{!homepage&&<div className="potm-medallion" aria-hidden="true"><Award size={68} strokeWidth={1.25}/><span>FAN'S<br/>CHOICE</span></div>}</div>
  <div className="potm-period"><div><CalendarDays size={19} aria-hidden="true"/><div><strong>{month?monthLabel(month):"Monthly voting"}</strong><small>{month?"Closes "+endLabel(month)+", 23:59 IST":"Loading voting period…"}</small></div></div><span className="potm-period-state">{winner?<Check size={16}/>:<LockKeyhole size={16}/>} {!nominees.length?"Shortlist unavailable":winner?"Vote recorded":ready?"Demo voting open":"Checking availability"}</span></div></div>
  {!homepage&&<p className="potm-notice">Demo shortlist — four illustrative nominees from the existing squad, not an official award shortlist. One vote per calendar month on this browser. No real poll or public results.</p>}
  {!nominees.length?<p role="status">Voting preview awaiting nominee updates.</p>:<MonthlyVoteBallot homepage={homepage} nominees={nominees} month={month} vote={vote} selected={selected} ready={ready} error={error} winner={winner} confirm={confirm} chooseNominee={chooseNominee}/>}
  <div className="potm-footer">{homepage&&<a className="potm-account-link" href="/account">Supporter dashboard <ArrowUpRight size={16} aria-hidden="true"/></a>}
  {homepage?<details className="potm-disclosure"><summary>About this demo poll</summary><p>Only the selected player and month are stored locally. No account data, real votes or public results. Browser storage can be cleared or edited; account-level enforcement requires a backend. The illustrative shortlist repeats each month until configured.</p></details>:<div className="potm-privacy"><ShieldCheck size={17} aria-hidden="true"/><span>Only the selected player and month are stored locally. No account data is saved. Browser storage can be cleared or edited; real account-level vote enforcement will require a backend. The demo shortlist repeats each month until configured.</span></div>}</div>
 </section>;
}
