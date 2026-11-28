import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {structuredData, canonical, serializeJsonLd} from "./structured-data.mjs";
const squad=JSON.parse(readFileSync(new URL("../data/squad.json",import.meta.url),"utf8"));
const pages=["home","squad","fixtures","news","fans","club","club/identity","club/management","club/partners","club/honours","club/stadium","club/careers",...squad.map(p=>"squad/"+p.slug)];
const metadata=Object.fromEntries(pages.map(p=>[p,[p,"Test description"]]));
test("all routes have unique page identifiers and correct breadcrumbs",()=>{
 for(const p of pages){
  const data=structuredData(p,metadata,squad);
  const graph=JSON.parse(serializeJsonLd(data))["@graph"];
  const web=graph.find(n=>n["@id"]===canonical(p)+"#webpage");
  assert.equal(web.url,canonical(p));
  assert.equal(new Set(graph.map(n=>n["@id"])).size,graph.length);
  const crumb=graph.find(n=>n["@type"]==="BreadcrumbList");
  if(p==="home") assert.equal(crumb,undefined);
  else assert.equal(crumb.itemListElement.at(-1).item,canonical(p));
  if(p.startsWith("squad/")){
    const player=squad.find(x=>p==="squad/"+x.slug);
    const person=graph.find(n=>n["@type"]==="Person");
    assert.equal(person.name,player.name);
    assert.equal(Boolean(person.image),Boolean(player.photo));
    assert.equal(web.mainEntity["@id"],person["@id"]);
  }
 }
});
test("squad lists every player and JSON-LD escapes script terminators",()=>{
 const list=structuredData("squad",metadata,squad)["@graph"].find(n=>n["@type"]==="ItemList");
 assert.equal(list.itemListElement.length,squad.length);
 assert.ok(!serializeJsonLd({x:"</script>"}).includes("<"));
});
