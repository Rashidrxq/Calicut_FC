import React,{useEffect,useState} from "react";
import {Ticket,Trash2,ArrowRight} from "lucide-react";
import {PassCollection} from "./DigitalTicket";
import {readWallet,walletKey} from "./demo-ticket-wallet";
export function MyTickets(){
  const [passes,setPasses]=useState(null);
  const [confirm,setConfirm]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{try{setPasses(readWallet(window.localStorage));}catch{setPasses([]);}},[]);
  function clear(){try{window.localStorage.removeItem(walletKey);setPasses([]);setConfirm(false);setError("");}catch{setError("Unable to clear this browser's saved passes.");}}
  return <div className="ticket-buy my-ticket-page"><div className="ticket-buy-mast"><div className="wrap"><span className="ticket-kicker">SUPPORTER AREA / PREVIEW</span><h1>My <em>tickets.</em></h1><p>Your matchday passes, all in one place.</p></div></div><div className="wrap ticket-buy-shell"><div className="ticket-buy-notice"><Ticket size={20}/><div><strong>Browser wallet · demonstration</strong><p>This is not a signed-in account. Only non-personal demo pass references are saved on this device. No payment, entry ticket or email has been issued.</p></div></div>{passes===null?<p role="status">Loading saved passes…</p>:passes.length===0?<div className="ticket-buy-complete"><h2>No saved passes yet.</h2><p>Finish the ticket checkout preview to see your passes here.</p><a className="ticket-buy-primary" href="/tickets">Explore tickets <ArrowRight size={18}/></a></div>:<><PassCollection passes={passes}/><div className="digital-wallet-actions"><a className="ticket-buy-primary" href="/tickets">Explore more tickets <ArrowRight size={18}/></a>{confirm?<><span>Remove all demo passes from this browser?</span><button type="button" onClick={clear}>Clear all</button><button type="button" onClick={()=>setConfirm(false)}>Cancel</button></>:<button type="button" onClick={()=>setConfirm(true)}><Trash2 size={16}/> Clear saved passes</button>}</div>{error&&<p role="alert">{error}</p>}</>}</div></div>;
}
