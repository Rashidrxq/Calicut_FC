import React from "react";
import {useTicketCheckout} from "./useTicketCheckout";
import {Check,Info} from "lucide-react";
import {TicketSelection} from "./TicketSelection";
import "./ticket-page.css";
import {TicketOrderSummary} from "./TicketOrderSummary";
import {TicketFaq} from "./TicketFaq";
import {TicketHero} from "./TicketHero";
import {TicketCompletion} from "./TicketCompletion";
import {TicketContactForm} from "./TicketContactForm";
import {TicketReview} from "./TicketReview";

const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const steps=["Select tickets","Your details","Review","Complete"];
export function TicketPage(){
  const {selection,matchId,setMatchId,step,setStep,contact,errors,confirmed,setConfirmed,passes,saved,heading,match,q,select,updateQuantity,change,fillSampleDetails,details,finish,restart}=useTicketCheckout();
  return <div className="ticket-buy">
    <TicketHero step={step} />
    <div className="wrap ticket-buy-shell" id="ticket-booking">
      <div className="ticket-buy-notice"><Info size={19}/><div><strong>Demonstration only — not an official ticket shop.</strong><p>Sample fixtures, section codes and prices are illustrative. No real booking, payment or valid entry ticket is created. Only non-personal demo passes are saved locally. Use fictional contact details.</p></div></div>
      <ol className="ticket-steps" aria-label="Booking progress">{steps.map((label,i)=><li key={label} aria-current={step===i?"step":undefined} data-done={step>i?"":undefined}><span>{step>i?<Check size={15}/>:String(i+1).padStart(2,"0")}</span><b>{label}</b></li>)}</ol>
      <div className="ticket-buy-grid">
        <div className="ticket-buy-main">
          <h2 tabIndex={-1} ref={heading}>{step===0?"Choose your match":step===1?"Ticket holder details":step===2?"Review your demo order":"Preview complete"}</h2>
          {step===0&&<TicketSelection matchId={matchId} setMatchId={setMatchId} selection={selection} q={q} select={select} updateQuantity={updateQuantity} money={money} onContinue={()=>setStep(1)}/>}
          {step===1&&<TicketContactForm contact={contact} errors={errors} change={change} details={details} onSample={fillSampleDetails} onBack={()=>setStep(0)}/>}
          {step===2&&<TicketReview contact={contact} confirmed={confirmed} setConfirmed={setConfirmed} onBack={()=>setStep(1)} finish={finish}/>}
          {step===3&&<TicketCompletion passes={passes} saved={saved} restart={restart}/>}
        </div>
        <TicketOrderSummary match={match} q={q} money={money}/>
      </div>
      <TicketFaq/>
    </div>
  </div>;
}
