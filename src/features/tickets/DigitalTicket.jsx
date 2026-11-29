import React,{useState} from "react";
import { Mail, Printer, ScanLine, X } from "lucide-react";
import { demoMatches,quote } from "./ticket-checkout-model";
import matchPhoto from "../../assets/match.webp";
import "./digital-ticket.css";

export function DigitalTicket({pass}){
  const match=demoMatches.find(m=>m.id===pass.matchId);
  const q=quote(pass.section,1);
  return <article className="digital-pass" aria-label={"Demo match pass "+pass.id}>
    <div className="digital-pass-photo" style={{backgroundImage:"linear-gradient(180deg,#06172522,#06172599),url("+matchPhoto+")"}}><img src="/crest.webp" width="48" height="56" alt=""/><span>THE BEACONS<br/>KOZHIKODE</span></div>
    <div className="digital-pass-main"><div className="digital-pass-top"><span>CALICUT FC / MATCHDAY</span><span>DEMO PASS</span></div><h3>THE<br/>BEACONS<span>.</span></h3><div className="digital-pass-match">CALICUT FC — {match.opponent}</div><dl><div><dt>VENUE</dt><dd>EMS Stadium</dd></div><div><dt>DATE / TIME</dt><dd>TBC</dd></div><div><dt>CLASS</dt><dd>{q.category.name}</dd></div><div><dt>SECTION</dt><dd>{pass.section}</dd></div><div><dt>PASS</dt><dd>{pass.number} / {pass.count}</dd></div></dl><div className="digital-pass-id">{pass.id}</div></div>
    <div className="digital-pass-stub"><span>ENTRY PASS</span><div className="digital-pass-scan"><ScanLine size={45} strokeWidth={1.2}/><small>QR NOT ISSUED</small></div><b>NOT VALID<br/>FOR ENTRY</b><small>calicut-fc.vercel.app</small></div>
  </article>;
}
export function PassCollection({passes}){
  const [emailPreview,setEmailPreview]=useState(false);
  function printPasses(){window.print();}
  return <div className="digital-pass-collection">
    <div className="digital-pass-toolbar"><button type="button" onClick={printPasses}><Printer size={17}/> Print / save PDF</button><button type="button" onClick={()=>setEmailPreview(v=>!v)} aria-expanded={emailPreview}><Mail size={17}/> Email preview</button></div>
    {emailPreview&&<section className="ticket-mail-preview"><div><strong>Example delivery email</strong><button type="button" aria-label="Close email preview" onClick={()=>setEmailPreview(false)}><X size={18}/></button></div><p><b>Subject:</b> Your Calicut FC matchday passes</p><p>Your {passes.length} matchday pass{passes.length===1?"":"es"} would be attached to this email after verified payment. Keep your pass ready at the stadium.</p><small>Preview only. No email has been sent. No recipient is stored.</small></section>}
    <div className="digital-pass-print">{passes.map(pass=><DigitalTicket key={pass.id} pass={pass}/>)}</div>
  </div>;
}
