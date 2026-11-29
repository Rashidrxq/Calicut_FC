import {useEffect,useRef,useState} from "react";
import {clampQuantity} from "./ticket-model";
import {demoMatches,getSelection,quote,validateContact} from "./ticket-checkout-model";
import {createDemoPasses,savePasses} from "./demo-ticket-wallet";

const empty={name:"",email:"",phone:"",accept:false};
export function useTicketCheckout(){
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
  function fillSampleDetails(){setContact({name:"Demo Supporter",email:"supporter@example.com",phone:"0000000000",accept:false});setErrors({});}
  function details(e){e.preventDefault();const next=validateContact(contact);setErrors(next);if(Object.keys(next).length){e.currentTarget.querySelector("#ticket-contact-"+Object.keys(next)[0])?.focus();return;}setStep(2);}
  function finish(){if(finishing.current||!confirmed||Object.keys(validateContact(contact)).length)return;finishing.current=true;const id="DEMO-"+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)).toUpperCase();const next=createDemoPasses(matchId,selection.section,selection.quantity,id);setPasses(next);try{setSaved(savePasses(window.localStorage,next));}catch{setSaved(false);}setContact(empty);setErrors({});setStep(3);}
  function restart(){finishing.current=false;setPasses([]);setSaved(false);setSelection(getSelection("B02",1));setMatchId(demoMatches[0].id);setContact(empty);setErrors({});setConfirmed(false);setStep(0);}
  return {selection,matchId,setMatchId,step,setStep,contact,errors,confirmed,setConfirmed,passes,saved,heading,match,q,select,updateQuantity,change,fillSampleDetails,details,finish,restart};
}
