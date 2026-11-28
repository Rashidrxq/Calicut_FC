import { demoMatches, quote } from "./ticket-checkout-model.js";
export const walletKey="cfc:demo-ticket-wallet:v1";
export function createDemoPasses(matchId,section,quantity,orderId){
  const match=demoMatches.find(m=>m.id===matchId);
  if(!match||typeof orderId!=="string"||!/^DEMO-[A-Z0-9-]{8,80}$/.test(orderId))throw new Error("Invalid demo order");
  const q=quote(section,quantity);
  return Array.from({length:q.quantity},(_,i)=>({id:orderId+"-"+String(i+1).padStart(2,"0"),matchId:match.id,section:q.section,number:i+1,count:q.quantity}));
}
export function normalizeWallet(value){
  if(!Array.isArray(value))return [];
  const seen=new Set();
  return value.filter(p=>p&&typeof p.id==="string"&&/^DEMO-[A-Z0-9-]{8,90}$/.test(p.id)&&demoMatches.some(m=>m.id===p.matchId)&&quote(p.section,1).section===p.section&&Number.isInteger(p.number)&&Number.isInteger(p.count)&&p.number>=1&&p.number<=p.count&&p.count<=6).filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;}).slice(0,100).map(({id,matchId,section,number,count})=>({id,matchId,section,number,count}));
}
export function readWallet(storage){try{return normalizeWallet(JSON.parse(storage.getItem(walletKey)||"[]"));}catch{return [];}}
export function savePasses(storage,passes){try{const next=normalizeWallet([...passes,...readWallet(storage)]);storage.setItem(walletKey,JSON.stringify(next));return passes.every(p=>next.some(n=>n.id===p.id));}catch{return false;}}
