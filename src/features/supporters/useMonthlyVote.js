import {useEffect,useRef,useState} from "react";
import squad from "../../../data/squad.json";
import {availableNominees,monthKey,readVote,castVote,votePrefix,InvalidSavedVoteError} from "./monthly-vote-model";

const nominees=availableNominees(squad);
export function useMonthlyVote(){
 const [month,setMonth]=useState(""),[vote,setVote]=useState(null),[selected,setSelected]=useState(""),[ready,setReady]=useState(false),[error,setError]=useState("");
 const busy=useRef(false),current=useRef("");

 useEffect(()=>{
  if(!nominees.length)return;
  function sync(){
   const next=monthKey();
   if(current.current!==next){current.current=next;setMonth(next);setSelected("");setError("");}
   try{setVote(readVote(window.localStorage,next));setReady(true);}catch(e){setVote(null);setReady(false);setError(e instanceof InvalidSavedVoteError?"Saved vote data is invalid. Clear this site’s stored vote to use the demo again.":"Local storage is unavailable. Voting preview cannot be saved.");}
  }
  function onStorage(e){if(e.key===null||e.key.startsWith(votePrefix))sync();}
  sync();const timer=window.setInterval(sync,30000);
  window.addEventListener("storage",onStorage);window.addEventListener("focus",sync);
  return()=>{window.clearInterval(timer);window.removeEventListener("storage",onStorage);window.removeEventListener("focus",sync);};
 },[]);
 function confirm(e){
  e.preventDefault();if(!nominees.length||!ready||vote||!selected||busy.current)return;
  busy.current=true;
  try{
   const result=castVote(window.localStorage,month,selected);
   if(result.vote){setVote(result.vote);setSelected("");setError("");}
   else if(result.reason==="expired"){const next=monthKey();current.current=next;setMonth(next);setSelected("");setVote(readVote(window.localStorage,next));setError("A new month has started. Select your nominee again.");}
   else {setError("Your vote could not be saved. Please try again.");}
  }catch{setError("Local storage is unavailable. Your vote has not been saved.");}
  finally{busy.current=false;}
 }
 const winner=nominees.find(p=>p.slug===vote);
 function chooseNominee(slug){setSelected(slug);setError("");}
 return {nominees,month,vote,selected,ready,error,winner,confirm,chooseNominee};
}
