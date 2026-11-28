import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { relatedPlayers } from "../src/seo/related-players.mjs";
import { auditLinks } from "./link-graph.mjs";
const squad=JSON.parse(readFileSync("data/squad.json","utf8"));
test("related cards stay unique, relevant, and cover each player",()=>{
 const incoming=new Set();
 for(const p of squad){
  const peers=relatedPlayers(p,squad);
  assert.equal(peers.length,Math.min(4,squad.length-1));
  assert.equal(new Set(peers.map(x=>x.slug)).size,peers.length);
  assert.ok(peers.every(x=>x.slug!==p.slug));
  const same=squad.filter(x=>x.slug!==p.slug&&x.position===p.position).length;
  assert.equal(peers.filter(x=>x.position===p.position).length,Math.min(4,same));
  peers.forEach(x=>incoming.add(x.slug));
 }
 assert.equal(incoming.size,squad.length);
});
test("crawler detects broken, noncanonical, empty and orphan links",()=>{
 const metadata={home:[],squad:[],news:[],fans:[]};
 const result=auditLinks({home:'<a href="/squad">Squad</a><a href="/missing">Bad</a><a href="/squad/">Duplicate</a>',squad:'<a href="/news" aria-label="Club news"></a><a href="/">Home</a>',news:'<a href="/"></a>',fans:""},metadata);
 assert.equal(result.depth.news,2);
 assert.deepEqual(result.orphans,["fans"]);
 assert.deepEqual(result.unreachable,["fans"]);
 assert.equal(result.broken.length,1);
 assert.equal(result.noncanonical.length,1);
 assert.equal(result.empty.length,1);
});

test("legacy internal hash links are reported",()=>{
 const result=auditLinks({home:'<a href="#/squad">Squad</a>',squad:'<a href="/">Home</a>'},{home:[],squad:[]});
 assert.equal(result.noncanonical.length,1);
});
