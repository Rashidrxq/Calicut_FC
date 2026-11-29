import React,{useState} from "react";
import {ArrowRight,ArrowUpRight,Check,UserRound} from "lucide-react";

const roles={FWD:"Forward",MID:"Midfielder",GK:"Goalkeeper",DEF:"Defender"};
const monthLabel=month=>new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"Asia/Kolkata"}).format(new Date(month+"-01T00:00:00Z"));

function NomineePortrait({player}){
 const [failed,setFailed]=useState(false);
 return <div className="potm-portrait"><span aria-hidden="true">{String(player.number).padStart(2,"0")}</span>{player.photo&&!failed?<img src={"/"+player.photo.replace(/^\//,"")} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<UserRound className="potm-fallback" size={64} aria-hidden="true"/>}</div>;
}
export function MonthlyVoteBallot({homepage,nominees,month,vote,selected,ready,error,winner,confirm,chooseNominee}){
 return <form onSubmit={confirm}>
   <fieldset className="potm-fieldset" disabled={!ready||!!vote}><legend>Choose your player</legend><div className="potm-grid">
    {nominees.map((p,index)=><label key={p.slug} className={"potm-card potm-card-"+index} data-selected={selected===p.slug||vote===p.slug?"":undefined}>
      <input className="potm-radio" type="radio" name="potm-nominee" value={p.slug} checked={(vote||selected)===p.slug} onChange={()=>chooseNominee(p.slug)} aria-label={"Vote for "+p.name}/>
      <NomineePortrait player={p}/>{homepage&&<span className="potm-ballot-index" aria-hidden="true">0{index+1} / 04</span>}
      <span className="potm-choice-mark" aria-hidden="true">{(selected===p.slug||vote===p.slug)&&<Check size={18}/>}</span>
      <div className="potm-player-meta"><span>#{p.number} / {roles[p.position]}</span><strong>{p.name}</strong><small>{vote===p.slug?"Your vote":vote?"Voting complete":selected===p.slug?"Selected":"Select player"}</small></div>
    </label>)}
   </div></fieldset>
   {winner?<div className="potm-receipt" role="status"><Check size={25} aria-hidden="true"/><div><strong>{homepage?"Your vote: "+winner.name:"Thank you, Beacon!"}</strong><p>{homepage?"Saved for "+monthLabel(month)+". Vote again next month.":"Your demo vote for "+winner.name+" is saved for "+monthLabel(month)+". You can vote again next month."}</p><a href={"/squad/"+winner.slug}>View player profile <ArrowUpRight size={15}/></a></div></div>:<div className="potm-confirm"><span>{selected?"Selected: "+nominees.find(p=>p.slug===selected)?.name:"Select one of the four nominees."}</span><button type="submit" disabled={!ready||!selected||!!vote}>Confirm vote <ArrowRight size={19}/></button></div>}
   {error&&<p className="supporter-error" role="alert">{error}</p>}
  </form>;
}
