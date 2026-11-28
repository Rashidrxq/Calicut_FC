import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {playerMetadata,playerSocialImage} from "../src/seo/player-seo.mjs";
const squad=JSON.parse(readFileSync(new URL("../data/squad.json",import.meta.url),"utf8"));
const origin="https://calicut-fc.vercel.app";
test("unique metadata for every squad member",()=>{
 const titles=new Set(), descriptions=new Set();
 for(const p of squad){
  const [title,description]=playerMetadata(p);
  assert.ok(title.includes(p.name));
  assert.ok(description.includes(p.name));
  assert.ok(description.includes("Shirt number "+p.number));
  assert.equal(description.includes("season statistics"),Object.values(p.stats||{}).some(Number.isFinite));
  titles.add(title); descriptions.add(description);
 }
 assert.equal(titles.size,squad.length);
 assert.equal(descriptions.size,squad.length);
});
test("social images exist and fallbacks never impersonate players",()=>{
 for(const p of squad){
  const image=playerSocialImage(p,origin);
  assert.equal(image.url,origin+"/"+(p.photo||"crest.webp"));
  assert.ok(existsSync(new URL("../public/"+(p.photo||"crest.webp"),import.meta.url)));
  assert.equal(image.alt,p.photo?p.name+" portrait":"Calicut FC crest");
 }
});
test("zero statistics count as available, empty records do not",()=>{
 const p={name:"Example",position:"GK",number:0,stats:{Goals:0}};
 assert.match(playerMetadata(p)[1],/season statistics/);
 assert.doesNotMatch(playerMetadata({...p,stats:{}})[1],/season statistics/);
});
