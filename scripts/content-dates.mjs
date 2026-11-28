import { readFileSync } from "node:fs";
export function stable(value){
 if(Array.isArray(value))return "["+value.map(stable).join(",")+"]";
 if(value!==null&&typeof value==="object")return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+stable(value[k])).join(",")+"}";
 return JSON.stringify(value);
}
export function fingerprint(value){
 let h=2166136261;
 for(const c of stable(value))h=Math.imul(h^c.codePointAt(0),16777619);
 return (h>>>0).toString(16).padStart(8,"0");
}
export function validDate(date){
 return typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
}
export function contentDates(metadata,squad,manifest){
 const dates={};
 for(const route of Object.keys(metadata)){
  if(route.startsWith("squad/")){
   const slug=route.slice(6), player=squad.find(p=>p.slug===slug), record=manifest.players[slug];
   if(!player||!record||record.fingerprint!==fingerprint(player))throw Error("Stale/missing player lastmod: "+slug+"; run npm run sitemap:sync after committing content");
   dates[route]=record.date;
  }else dates[route]=manifest.sections[route];
  if(!validDate(dates[route]))throw Error("Invalid/missing lastmod: "+route);
 }
 return dates;
}
export function readContentDates(metadata,squad){
 return contentDates(metadata,squad,JSON.parse(readFileSync("data/seo-lastmod.json","utf8")));
}
