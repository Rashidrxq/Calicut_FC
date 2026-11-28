import { execFileSync } from "node:child_process";
import { readFileSync,writeFileSync } from "node:fs";
import { createMetadata } from "../src/seo/metadata.mjs";
import { sitemapXml } from "../src/seo/routes.mjs";
import { contentDates, fingerprint, stable, validDate } from "./content-dates.mjs";
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
if(git("rev-parse","--is-shallow-repository")==="true")throw Error("Full Git history required: git fetch --unshallow");
const squad=JSON.parse(readFileSync("data/squad.json","utf8"));
const manifest=JSON.parse(readFileSync("data/seo-lastmod.json","utf8"));
const revisions=git("log","--format=%H%x09%cI","--","data/squad.json").split("\n").filter(Boolean).map(line=>line.split("\t")).map(([sha,date])=>{
 let players=[];try{players=JSON.parse(git("show",sha+":data/squad.json"));}catch{}
 return {sha,date:date.slice(0,10),players};
});
for(const p of squad){
 const current=stable(p);
 if(stable(revisions[0]?.players.find(x=>x.slug===p.slug)??null)!==current)throw Error("Commit squad content before syncing: "+p.slug);
 let latest=revisions[0];
 for(const revision of revisions){
  if(stable(revision.players.find(x=>x.slug===p.slug)??null)!==current)break;
  latest=revision;
 }
 const previous=manifest.players[p.slug];
 manifest.players[p.slug]=previous?.fingerprint===fingerprint(p)?previous:{date:latest.date,fingerprint:fingerprint(p)};
}
for(const slug of Object.keys(manifest.players))if(!squad.some(p=>p.slug===slug))delete manifest.players[slug];
for(const arg of process.argv.slice(2)){
 const [route,date]=arg.split("=");
 if(!Object.hasOwn(manifest.sections,route)||!validDate(date))throw Error("Use route=YYYY-MM-DD for a verified meaningful section update: "+arg);
 manifest.sections[route]=date;
}
const metadata=createMetadata(squad);
const xml=sitemapXml(metadata,contentDates(metadata,squad,manifest));
writeFileSync("data/seo-lastmod.json",JSON.stringify(manifest,null,2)+"\n");
writeFileSync("public/sitemap.xml",xml);
console.log("Synced "+Object.keys(metadata).length+" content-dated routes");
