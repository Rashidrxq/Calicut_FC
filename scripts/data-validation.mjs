// Build-time validation for all eight editorial datasets. No data mutation.
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
export const datasetNames=["squad","fixtures","news","honours","club-sections","store-products","instant-videos","globe-land-dots"];
const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const text=x=>typeof x==="string"&&x.trim().length>0;
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const slug=x=>typeof x==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const instant=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(x)&&date(x.slice(0,10))&&Number.isFinite(Date.parse(x));
const score=x=>Array.isArray(x)&&x.length===2&&x.every(integer);
const url=x=>{try{return typeof x==="string"&&new URL(x).protocol==="https:";}catch{return false;}};
const clubPaths=["club","club/identity","club/management","club/partners","club/honours","club/stadium","club/scouts","club/careers"];
const internalRoutes=new Set(["/","/squad","/squad/matchday","/fixtures","/news","/fans","/fans/register","/account","/account/tickets","/tickets","/store",...clubPaths.map(p=>"/"+p)]);
export function validateData(data,{assetExists=()=>true}={}){
 const errors=[];const check=(ok,path,detail)=>{if(!ok)errors.push(path+": "+detail);};
 function list(value,path,fn,key){
  if(!Array.isArray(value)){check(false,path,"expected array");return;}
  const seen=new Set();
  value.forEach((x,i)=>{const p=path+"["+i+"]";if(!record(x)){check(false,p,"expected object");return;}fn(x,p);if(key){const id=key(x);check(!seen.has(id),p,"duplicate identifier "+String(id));seen.add(id);}});
 }
 const fields=(x,p,names)=>names.forEach(k=>check(text(x[k]),p+"."+k,"required non-empty string"));
 const squad=Array.isArray(data.squad)?data.squad:[];
 const routes=new Set([...internalRoutes,...squad.filter(p=>record(p)&&slug(p.slug)).map(p=>"/squad/"+p.slug)]);
 const articles=Array.isArray(data.news)?data.news:[];
 for (const a of articles) if (record(a)&&slug(a.slug)&&Array.isArray(a.body)&&a.body.length&&a.body.every(text)) routes.add("/news/"+a.slug);
 const link=x=>url(x)||(typeof x==="string"&&routes.has(x.startsWith("#/")?x.slice(1):x));
 list(data.squad,"squad",(x,p)=>{
  fields(x,p,["name","country"]);check(slug(x.slug)&&x.slug!=="matchday",p+".slug","invalid or reserved route slug");check(integer(x.number)&&x.number>0,p+".number","expected positive integer");check(["GK","DEF","MID","FWD"].includes(x.position),p+".position","unknown position");
  check(x.photo===null||(typeof x.photo==="string"&&/^players\/[a-z0-9-]+\.webp$/.test(x.photo)&&assetExists("public/"+x.photo)),p+".photo","expected null or existing player WebP");
  if(x.leagueName!==undefined)check(text(x.leagueName),p+".leagueName","expected string");
  if(x.stats!==undefined)check(record(x.stats)&&Object.values(x.stats).every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0),p+".stats","expected nonnegative numeric statistics");
 },x=>x.slug);
 const f=data.fixtures;
 if(!record(f))check(false,"fixtures","expected object");else{
  check(text(f.season),"fixtures.season","required season");
  const clubs=Array.isArray(f.leagueClubs)?f.leagueClubs:[];
  check(Array.isArray(f.leagueClubs)&&clubs.every(text)&&new Set(clubs).size===clubs.length&&clubs.includes("Calicut FC"),"fixtures.leagueClubs","expected unique names including Calicut FC");
  list(f.results,"fixtures.results",(x,p)=>{fields(x,p,["home","away","venue"]);check(date(x.date),p+".date","invalid date");check(score(x.score),p+".score","expected two nonnegative integer scores");check(clubs.includes(x.home)&&clubs.includes(x.away)&&x.home!==x.away&&(x.home==="Calicut FC"||x.away==="Calicut FC"),p,"invalid club matchup");},x=>JSON.stringify([x.date,x.home,x.away]));
  list(f.upcoming,"fixtures.upcoming",(x,p)=>{fields(x,p,["stage","opponent"]);check(clubs.includes(x.opponent)&&x.opponent!=="Calicut FC",p+".opponent","unknown opponent");check(x.kickoff===null||instant(x.kickoff),p+".kickoff","expected null or timestamp with timezone");check(x.venue===null||text(x.venue),p+".venue","expected null or venue");},x=>JSON.stringify([x.stage,x.opponent,x.kickoff]));
 }
 list(data.news,"news",(x,p)=>{fields(x,p,["category","title","summary","source"]);check(date(x.date),p+".date","invalid date");check(link(x.url),p+".url","expected HTTPS or existing internal route");if(x.slug!==undefined){check(slug(x.slug)&&x.url==="/news/"+x.slug,p+".slug","expected matching article route");check(Array.isArray(x.body)&&x.body.length>0&&x.body.every(text),p+".body","expected article paragraphs");check(url(x.sourceUrl),p+".sourceUrl","expected HTTPS URL");}check(["match","shield","champions"].includes(x.image)&&assetExists("src/assets/"+x.image+".webp"),p+".image","unknown or missing editorial image");},x=>x.slug ?? x.title);
 list(data.honours,"honours",(x,p)=>{fields(x,p,["honour","opponent","summary"]);check(integer(x.season)&&x.season>0,p+".season","invalid season");check(integer(x.year)&&x.year>=1900&&x.year<=9999,p+".year","invalid year");check(score(x.score),p+".score","invalid score");if(x.date!==undefined)check(date(x.date),p+".date","invalid date");if(x.venue!==undefined)check(text(x.venue),p+".venue","invalid venue");if(x.source!==undefined)check(url(x.source),p+".source","expected HTTPS URL");},x=>x.year);
 list(data["club-sections"],"club-sections",(x,p)=>{fields(x,p,["label","description"]);check(clubPaths.includes(x.path),p+".path","unknown club route");},x=>x.path);
 check(Array.isArray(data["club-sections"])&&clubPaths.every(path=>data["club-sections"].some(x=>x?.path===path)),"club-sections","all existing club routes must be registered");
 list(data["store-products"],"store-products",(x,p)=>{fields(x,p,["name","description"]);check(slug(x.id)&&x.id!=="bag",p+".id","invalid or reserved product ID");check(["Kits","Lifestyle","Accessories"].includes(x.category),p+".category","unknown category");check(["jersey","scarf","cap"].includes(x.art),p+".art","unknown artwork");check(Array.isArray(x.sizes)&&x.sizes.length>0&&x.sizes.every(text)&&new Set(x.sizes).size===x.sizes.length,p+".sizes","expected unique non-empty sizes");},x=>x.id);
 list(data["instant-videos"],"instant-videos",(x,p)=>{fields(x,p,["title","category","date","detail"]);check(typeof x.id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(x.id),p+".id","invalid YouTube video ID");if(x.duration!==undefined)check(text(x.duration),p+".duration","expected duration label");},x=>x.id);
 const dots=data["globe-land-dots"];
 check(Array.isArray(dots)&&dots.length>0,"globe-land-dots","expected nonempty coordinate array");
 if(Array.isArray(dots))dots.forEach((x,i)=>check(Array.isArray(x)&&x.length===2&&Number.isFinite(x[0])&&Math.abs(x[0])<=90&&Number.isFinite(x[1])&&Math.abs(x[1])<=180,"globe-land-dots["+i+"]","invalid latitude/longitude"));
 return errors;
}
export function readDatasets(root){
 const datasets={},errors=[];
 for(const name of datasetNames){try{datasets[name]=JSON.parse(readFileSync(resolve(root,"data",name+".json"),"utf8"));}catch(e){errors.push("data/"+name+".json: "+e.message);}}
 return {datasets,errors};
}
export function validateRepository(root){
 const {datasets,errors}=readDatasets(root);
 return [...errors,...validateData(datasets,{assetExists:path=>{const file=resolve(root,path);return existsSync(file)&&statSync(file).isFile();}})];
}
