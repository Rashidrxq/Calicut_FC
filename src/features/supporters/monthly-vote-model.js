// Demonstration shortlist. Replace with admin-configured monthly campaigns when a backend exists.
export const nomineeSlugs=["maximiliano-urruti","leo-david","federico-boasso","mirshad-michu"];
export const votePrefix="cfc:potm:demo:v1:";
export function resolveNominees(roster){
 const players=nomineeSlugs.map(slug=>roster.find(p=>p.slug===slug));
 if(players.some(p=>!p)||new Set(players.map(p=>p.slug)).size!==4)throw Error("Invalid demo nominee roster");
 return players;
}
export function monthKey(now=Date.now()){
 const d=new Date(now+330*60000);
 return d.toISOString().slice(0,7);
}
export function nextMonthStart(month){
 const [y,m]=month.split("-").map(Number);
 return Date.UTC(y,m,1)-330*60000;
}
export function readVote(storage,month){
 const value=storage.getItem(votePrefix+month);
 if(value===null)return null;
 if(!nomineeSlugs.includes(value))throw new InvalidSavedVoteError("Unrecognized saved vote");
 return value;
}
export function castVote(storage,month,slug,now=Date.now()){
 if(month!==monthKey(now))return {ok:false,reason:"expired"};
 if(!nomineeSlugs.includes(slug))return {ok:false,reason:"invalid"};
 try{
  const existing=readVote(storage,month);
  if(existing)return {ok:false,reason:"already",vote:existing};
  storage.setItem(votePrefix+month,slug);
  if(readVote(storage,month)!==slug)return {ok:false,reason:"storage"};
  return {ok:true,vote:slug};
 }catch{return {ok:false,reason:"storage"};}
}

// Keep strict resolution available for tests; an incomplete configured shortlist closes the demo ballot.
export function availableNominees(roster){try{return resolveNominees(roster);}catch{return [];}}
export class InvalidSavedVoteError extends Error{}
