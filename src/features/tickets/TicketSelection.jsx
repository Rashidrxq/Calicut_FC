import React from "react";
import {ArrowRight,Check,Minus,Plus,CalendarDays} from "lucide-react";
import {StadiumPlan} from "./MatchTickets";
import {classes,zones} from "./ticket-model";
import {demoMatches,quote} from "./ticket-checkout-model";

export function TicketSelection({matchId,setMatchId,selection,q,select,updateQuantity,money,onContinue}){
  return <>
            <div className="ticket-demo-matches">{demoMatches.map(m=><button key={m.id} type="button" aria-pressed={matchId===m.id} onClick={()=>setMatchId(m.id)}><img src="/crest.webp" width="39" height="46" alt=""/><div><small>DEMO / {m.label}</small><strong>Calicut FC vs {m.opponent}</strong><span><CalendarDays size={13}/> Date not announced</span></div>{matchId===m.id&&<Check size={18}/>}</button>)}</div>
            <div className="ticket-buy-selection"><StadiumPlan selected={selection.section} select={select}/><div className="ticket-option-card"><h3>Ticket class / sample price</h3><div className="ticket-classes">{classes.map(c=><button key={c.id} type="button" aria-pressed={q.category.id===c.id} onClick={()=>{if(c.id!==q.category.id)select(zones.find(z=>z.tier===c.id).id);}}><i style={{background:c.color}}/><span><b>{c.name}</b><small>{c.description}</small></span><strong>{money(quote(zones.find(z=>z.tier===c.id).id,1).unit)}</strong></button>)}</div><h3 className="ticket-buy-section-label">Section</h3><div className="ticket-section-buttons" role="group" aria-label="Select illustrative section">{zones.filter(z=>z.tier===q.category.id).map(z=><button key={z.id} type="button" aria-pressed={selection.section===z.id} onClick={()=>select(z.id)}>{z.id}</button>)}</div><p className="ticket-selection">{q.zone.label} · {q.zone.id}</p><div className="ticket-buy-quantity"><h3>Quantity</h3><div className="ticket-quantity"><button type="button" disabled={q.quantity===1} onClick={()=>updateQuantity(-1)} aria-label="Remove ticket"><Minus size={17}/></button><output aria-live="polite">{q.quantity}</output><button type="button" disabled={q.quantity===6} onClick={()=>updateQuantity(1)} aria-label="Add ticket"><Plus size={17}/></button></div></div></div></div>
            <button type="button" className="ticket-buy-primary" onClick={onContinue}>Continue to details <ArrowRight size={19}/></button>
          </>;
}
