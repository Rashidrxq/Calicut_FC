import React from "react";
import {ArrowLeft,ArrowRight,ShieldCheck} from "lucide-react";

export function TicketReview({contact,confirmed,setConfirmed,onBack,finish}){
  return <div className="ticket-buy-review"><div className="ticket-buy-review-card"><h3>Contact details <button type="button" onClick={onBack}>Edit</button></h3><p>{contact.name}<br/>{contact.email}<br/>{contact.phone}</p></div><div className="ticket-buy-review-card"><h3>Payment preview</h3><p><ShieldCheck size={18}/> No payment provider connected. Do not enter card, bank or UPI details.</p><label className="ticket-buy-consent"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I understand this will only finish a simulated order.</label></div><div className="ticket-buy-actions"><button type="button" className="ticket-buy-secondary" onClick={onBack}><ArrowLeft size={17}/> Back</button><button type="button" className="ticket-buy-primary" disabled={!confirmed} onClick={finish}>Complete demo order <ArrowRight size={19}/></button></div></div>;
}
