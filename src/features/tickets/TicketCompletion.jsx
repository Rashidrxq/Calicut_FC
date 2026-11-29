import React from "react";
import {ArrowRight,ArrowUpRight,Check} from "lucide-react";
import {PassCollection} from "./DigitalTicket";

export function TicketCompletion({passes,saved,restart}){
  return <div className="ticket-buy-complete"><span className="ticket-complete-icon"><Check size={36}/></span><h3>You're matchday ready — in preview.</h3><p>The demo order has been completed locally. No money was charged, no seat was held, no valid entry ticket was issued, and your entered details were cleared.</p><PassCollection passes={passes}/><p role="status">{saved?"Demo passes saved in My Tickets on this device.":"Browser storage unavailable; print or save these passes before leaving."} No email was sent.</p><a className="ticket-buy-secondary" href="/account/tickets">My Tickets <ArrowUpRight size={17}/></a><button type="button" className="ticket-buy-primary" onClick={restart}>Start another preview <ArrowRight size={18}/></button></div>;
}
