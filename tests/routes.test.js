import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {staticPages,clubPaths,navigationPages,createMetadata,resolveRoute,resolveLocation,pageUrl,playerPage,isIndexable,prerenderFile} from "../src/routes/registry.js";
const read=name=>JSON.parse(readFileSync(new URL("../data/"+name+".json",import.meta.url),"utf8"));
const squad=read("squad"),sections=read("club-sections"),metadata=createMetadata(squad);
test("preserve static route inventory, ordering and club data coverage",()=>{
 assert.deepEqual(staticPages,["home","squad","squad/matchday","fixtures","news","fans","fans/register","account","account/tickets","tickets","store","club","club/identity","club/management","club/partners","club/honours","club/stadium","club/scouts","club/careers"]);
 assert.deepEqual(clubPaths,sections.map(s=>s.path));
 assert.deepEqual(Object.keys(navigationPages),["home","club","squad","fixtures","news","fans","tickets","store"]);
 assert.equal(Object.keys(metadata).length,staticPages.length+squad.length);
 for(const p of Object.keys(metadata)){assert.equal(metadata[p].length,2);assert.ok(metadata[p].every(v=>typeof v==="string"&&v.length));assert.notEqual(resolveRoute(p,sections,squad).kind,"not-found");}
});
test("player and club routes retain exact data and navigation grouping",()=>{
 for(const p of squad){const route=resolveRoute(playerPage(p.slug),sections,squad);assert.equal(route.kind,"player");assert.equal(route.player,p);assert.equal(route.activePage,"squad");}
 for(const section of sections){const route=resolveRoute(section.path,sections,squad);assert.equal(route.kind,"club-section");assert.equal(route.section,section);assert.equal(route.activePage,section.path);}
 assert.equal(resolveRoute("squad/matchday",sections,squad).kind,"squad/matchday");
 assert.equal(resolveRoute("squad/matchday",sections,squad).activePage,"squad");
 assert.equal(resolveRoute("fans/register",sections,squad).activePage,"fans");
 for(const p of ["unknown","constructor","__proto__","squad/missing"])assert.equal(resolveRoute(p,sections,squad).kind,"not-found");
});
test("legacy hash navigation and canonical clean URLs remain compatible",()=>{
 for(const p of Object.keys(metadata)){assert.deepEqual(resolveLocation(pageUrl(p),"","",metadata),{page:p,redirect:null,known:true});assert.deepEqual(resolveLocation("/","#/"+p,"?x=1",metadata),{page:p,redirect:pageUrl(p)+"?x=1",known:true});}
 assert.deepEqual(resolveLocation("/fixtures/","#/unknown","?x=1",metadata),{page:"fixtures",redirect:null,known:true});
 assert.deepEqual(resolveLocation("/constructor","","",metadata),{page:"constructor",redirect:null,known:false});
 assert.equal(resolveLocation("/","#main","",metadata).redirect,null);
});
test("prerender paths and sitemap eligibility match previous policy",()=>{
 assert.equal(prerenderFile("home"),"dist/index.html");assert.equal(prerenderFile("club/stadium"),"dist/club/stadium.html");
 assert.deepEqual(Object.keys(metadata).filter(p=>!isIndexable(p)),["account","account/tickets"]);
 assert.equal(Object.keys(metadata).filter(isIndexable).length,staticPages.length+squad.length-2);
 const empty=createMetadata([]);assert.deepEqual(Object.keys(empty),staticPages);
 assert.equal(resolveRoute("squad/missing",sections,[]).kind,"not-found");
});
