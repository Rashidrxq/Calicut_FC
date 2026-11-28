import React,{useEffect,useRef,useState} from "react";
import {ArrowRight,ArrowLeft,ArrowUpRight,Ticket,Check,Minus,Plus,ShieldCheck,MapPin,CalendarDays,Info} from "lucide-react";
import {StadiumPlan} from "./MatchTickets";
import {classes,zones,clampQuantity} from "./ticket-model";
import {demoMatches,getSelection,quote,validateContact} from "./ticket-checkout-model";
import "./ticket-page.css";
import {TicketHero} from "./TicketHero";
import {PassCollection} from "./DigitalTicket";
import {createDemoPasses,savePasses} from "./demo-ticket-wallet";
import posthog,{isPosthogConfigured,posthogLog} from "../posthog";

const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const empty={name:"",email:"",phone:"",accept:false};
const steps=["Select tickets","Your details","Review","Complete"];
export function TicketPage(){
  const [selection,setSelection]=useState(()=>getSelection("B02",1));
  const [matchId,setMatchId]=useState(demoMatches[0].id);
  const [step,setStep]=useState(0);
  const [contact,setContact]=useState(empty);
  const [errors,setErrors]=useState({});
  const [confirmed,setConfirmed]=useState(false);
  const [passes,setPasses]=useState([]);
  const [saved,setSaved]=useState(false);
  const finishing=useRef(false);
  const heading=useRef(null);
  const didMount=useRef(false);
  const match=demoMatches.find(m=>m.id===matchId);
  const q=quote(selection.section,selection.quantity);
  useEffect(()=>{const params=new URLSearchParams(window.location.search);setSelection(getSelection(params.get("section"),params.get("quantity")));},[]);
  useEffect(()=>{if(didMount.current)heading.current?.focus();else didMount.current=true;},[step]);
  const select=section=>{setSelection(s=>({...s,section}));setConfirmed(false);};
  const updateQuantity=delta=>{setSelection(s=>({...s,quantity:clampQuantity(s.quantity+delta)}));setConfirmed(false);};
  const change=(field,value)=>{setContact(s=>({...s,[field]:value}));setErrors(s=>({...s,[field]:undefined}));setConfirmed(false);};
  function details(e){e.preventDefault();const next=validateContact(contact);setErrors(next);if(Object.keys(next).length){e.currentTarget.querySelector("#ticket-contact-"+Object.keys(next)[0])?.focus();return;}posthogLog.info("ticket checkout details validated",{ticket_class:q.category.id,section:q.zone.id,quantity:q.quantity});setStep(2);}
  function beginCheckout(){if(isPosthogConfigured)posthog.capture("ticket_checkout_started",{ticket_class:q.category.id,section:q.zone.id,quantity:q.quantity});posthogLog.info("ticket checkout started",{ticket_class:q.category.id,section:q.zone.id,quantity:q.quantity});setStep(1);}
  function finish(){if(finishing.current||!confirmed||Object.keys(validateContact(contact)).length)return;finishing.current=true;const id="DEMO-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)).toUpperCase();const next=createDemoPasses(matchId,selection.section,selection.quantity,id);let passesSaved=false;try{passesSaved=savePasses(window.localStorage,next);setSaved(passesSaved);}catch{setSaved(false);}if(isPosthogConfigured)posthog.capture("ticket_checkout_completed",{match_id:matchId,ticket_class:q.category.id,section:q.zone.id,quantity:q.quantity,demo_total:q.total,passes_saved:passesSaved});posthogLog.info("ticket checkout completed",{match_id:matchId,ticket_class:q.category.id,section:q.zone.id,quantity:q.quantity,passes_saved:passesSaved});setPasses(next);setContact(empty);setErrors({});setStep(3);}
  function restart(){finishing.current=false;setPasses([]);setSaved(false);setSelection(getSelection("B02",1));setMatchId(demoMatches[0].id);setContact(empty);setErrors({});setConfirmed(false);setStep(0);}
  return <div className="ticket-buy">
    <TicketHero step={step} />
    <div className="wrap ticket-buy-shell" id="ticket-booking">
      <div className="ticket-buy-notice"><Info size={19}/><div><strong>Demonstration only — not an official ticket shop.</strong><p>Sample fixtures, section codes and prices are illustrative. No real booking, payment or valid entry ticket is created. Only non-personal demo passes are saved locally. Use fictional contact details.</p></div></div>
      <ol className="ticket-steps" aria-label="Booking progress">{steps.map((label,i)=><li key={label} aria-current={step===i?"step":undefined} data-done={step>i?"":undefined}><span>{step>i?<Check size={15}/>:String(i+1).padStart(2,"0")}</span><b>{label}</b></li>)}</ol>
      <div className="ticket-buy-grid">
        <div className="ticket-buy-main">
          <h2 tabIndex={-1} ref={heading}>{step===0?"Choose your match":step===1?"Ticket holder details":step===2?"Review your demo order":"Preview complete"}</h2>
          {step===0&&<>
            <div className="ticket-demo-matches">{demoMatches.map(m=><button key={m.id} type="button" aria-pressed={matchId===m.id} onClick={()=>setMatchId(m.id)}><img src="/crest.webp" width="39" height="46" alt=""/><div><small>DEMO / {m.label}</small><strong>Calicut FC vs {m.opponent}</strong><span><CalendarDays size={13}/> Date not announced</span></div>{matchId===m.id&&<Check size={18}/>}</button>)}</div>
            <div className="ticket-buy-selection"><StadiumPlan selected={selection.section} select={select}/><div className="ticket-option-card"><h3>Ticket class / sample price</h3><div className="ticket-classes">{classes.map(c=><button key={c.id} type="button" aria-pressed={q.category.id===c.id} onClick={()=>{if(c.id!==q.category.id)select(zones.find(z=>z.tier===c.id).id);}}><i style={{background:c.color}}/><span><b>{c.name}</b><small>{c.description}</small></span><strong>{money(quote(zones.find(z=>z.tier===c.id).id,1).unit)}</strong></button>)}</div><h3 className="ticket-buy-section-label">Section</h3><div className="ticket-section-buttons" role="group" aria-label="Select illustrative section">{zones.filter(z=>z.tier===q.category.id).map(z=><button key={z.id} type="button" aria-pressed={selection.section===z.id} onClick={()=>select(z.id)}>{z.id}</button>)}</div><p className="ticket-selection">{q.zone.label} · {q.zone.id}</p><div className="ticket-buy-quantity"><h3>Quantity</h3><div className="ticket-quantity"><button type="button" disabled={q.quantity===1} onClick={()=>updateQuantity(-1)} aria-label="Remove ticket"><Minus size={17}/></button><output aria-live="polite">{q.quantity}</output><button type="button" disabled={q.quantity===6} onClick={()=>updateQuantity(1)} aria-label="Add ticket"><Plus size={17}/></button></div></div></div></div>
            <button type="button" className="ticket-buy-primary" onClick={beginCheckout}>Continue to details <ArrowRight size={19}/></button>
          </>}
          {step===1&&<form className="ticket-buy-form" onSubmit={details} noValidate><p>Try the checkout with fictional information only. Contact details are not sent or stored.</p><button className="ticket-fill-demo" type="button" onClick={()=>{setContact({name:"Demo Supporter",email:"supporter@example.com",phone:"0000000000",accept:false});setErrors({});}}>Use sample details</button>
            {[["name","Full name","text",100],["email","Email address","email",254],["phone","Phone number","tel",20]].map(([field,label,type,max])=><div className="ticket-contact-field" key={field}><label htmlFor={"ticket-contact-"+field}>{label}</label><input id={"ticket-contact-"+field} type={type} value={contact[field]} autoComplete="off" maxLength={max} required aria-invalid={!!errors[field]} aria-describedby={errors[field]?"ticket-error-"+field:undefined} onChange={e=>change(field,e.target.value)}/>{errors[field]&&<small id={"ticket-error-"+field} role="alert">{errors[field]}</small>}</div>)}
            <label className="ticket-buy-consent"><input type="checkbox" id="ticket-contact-accept" checked={contact.accept} onChange={e=>change("accept",e.target.checked)} aria-invalid={!!errors.accept} aria-describedby={errors.accept?"ticket-error-accept":undefined}/><span>I understand this is a demonstration and does not reserve or purchase tickets.</span></label>{errors.accept&&<small className="ticket-field-error" id="ticket-error-accept" role="alert">{errors.accept}</small>}<div className="ticket-buy-actions"><button type="button" className="ticket-buy-secondary" onClick={()=>setStep(0)}><ArrowLeft size={17}/> Back</button><button type="submit" className="ticket-buy-primary">Review order <ArrowRight size={19}/></button></div></form>}
          {step===2&&<div className="ticket-buy-review"><div className="ticket-buy-review-card"><h3>Contact details <button type="button" onClick={()=>setStep(1)}>Edit</button></h3><p>{contact.name}<br/>{contact.email}<br/>{contact.phone}</p></div><div className="ticket-buy-review-card"><h3>Payment preview</h3><p><ShieldCheck size={18}/> No payment provider connected. Do not enter card, bank or UPI details.</p><label className="ticket-buy-consent"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I understand this will only finish a simulated order.</label></div><div className="ticket-buy-actions"><button type="button" className="ticket-buy-secondary" onClick={()=>setStep(1)}><ArrowLeft size={17}/> Back</button><button type="button" className="ticket-buy-primary" disabled={!confirmed} onClick={finish}>Complete demo order <ArrowRight size={19}/></button></div></div>}
          {step===3&&<div className="ticket-buy-complete"><span className="ticket-complete-icon"><Check size={36}/></span><h3>You're matchday ready — in preview.</h3><p>The demo order has been completed locally. No money was charged, no seat was held, no valid entry ticket was issued, and your entered details were cleared.</p><PassCollection passes={passes}/><p role="status">{saved?"Demo passes saved in My Tickets on this device.":"Browser storage unavailable; print or save these passes before leaving."} No email was sent.</p><a className="ticket-buy-secondary" href="/account/tickets">My Tickets <ArrowUpRight size={17}/></a><button type="button" className="ticket-buy-primary" onClick={restart}>Start another preview <ArrowRight size={18}/></button></div>}
        </div>
        <aside className="ticket-summary ticket-buy-summary" aria-label="Order summary"><span className="ticket-summary-kicker">YOUR ORDER / DEMO</span><h3>Matchday pass</h3><div className="ticket-summary-match"><img src="/crest.webp" alt="" width="39" height="45"/><div><strong>Calicut FC vs {match.opponent}</strong><small>{match.label} · Illustrative fixture</small></div></div><p className="ticket-buy-location"><MapPin size={15}/> EMS Stadium · Kozhikode</p><dl aria-live="polite"><div><dt>Class</dt><dd>{q.category.name}</dd></div><div><dt>Section</dt><dd>{q.zone.id}</dd></div><div><dt>Tickets × {money(q.unit)}</dt><dd>{money(q.subtotal)}</dd></div><div><dt>Sample service fee</dt><dd>{money(q.fee)}</dd></div></dl><div className="ticket-total"><span>Demo total</span><strong>{money(q.total)}</strong></div><p>Illustrative pricing only. No live inventory or actual checkout.</p><a href="/fixtures">Official schedule updates when confirmed <ArrowUpRight size={15}/></a></aside>
      </div>
      <section className="ticket-buy-faq" aria-labelledby="ticket-faq-heading"><h2 id="ticket-faq-heading">Matchday information</h2>{[["Are these real tickets?","No. This is an independent supporter project and the booking experience is a demonstration."],["How do I choose seats?","Select an illustrative category and section on the stadium schematic. Individual seat numbers and availability require official venue inventory."],["Can I pay online?","Not yet. A verified ticket provider and secure server-side payment integration are required."],["Where can I find match updates?","Use the fixtures page or the official league and club channels."]].map(([a,b])=><details key={a}><summary>{a}</summary><p>{b}</p></details>)}</section>
    </div>
  </div>;
}
