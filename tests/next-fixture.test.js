import test from "node:test";import assert from "node:assert/strict";import {nextFixture,kickoffCountdown} from "../src/components/next-fixture-model.js";
const now=Date.parse("2026-11-28T12:00:00Z");
test("next fixture prefers nearest future confirmed kickoff",()=>{const unknown={kickoff:null},past={kickoff:"2026-11-27T12:00:00Z"},late={kickoff:"2026-12-05T12:00:00Z"},soon={kickoff:"2026-11-29T12:00:00Z"};assert.equal(nextFixture([unknown,past,late,soon],now),soon);assert.equal(nextFixture([past,unknown],now),unknown);assert.equal(nextFixture([past],now),null);});
test("countdown only for valid future kickoffs",()=>{assert.deepEqual(kickoffCountdown("2026-11-29T13:15:00Z",now),{days:1,hours:1,minutes:15});assert.equal(kickoffCountdown(null,now),null);assert.equal(kickoffCountdown("invalid",now),null);assert.equal(kickoffCountdown("2026-11-27T12:00:00Z",now),null);});

import {reconcileFixtures,reconcileNews} from "../src/lib/editorial-live.js";
import {fixtures,news} from "../src/lib/public-editorial.js";
const kombans = "Thiruvananthapuram Kombans FC";
const forca = "Forca Kochi FC";
const stale = {slug:"upcoming-slk-semi-final-thiruvananthapuram-kombans-fc",opponent:kombans,stage:"SLK semi-final",matchStatus:"SCHEDULED"};
test("verified playoff results and final survive a stale CMS fixture response",()=>{
 const old={stage:"League Stage",opponent:kombans,matchStatus:"COMPLETED",isHome:true,clubScore:2,opponentScore:0,kickoffAt:"2026-09-26T14:00:00Z"};
 const fresh={...old,stage:"Semi-final",clubScore:4,opponentScore:3,kickoffAt:"2026-12-06T14:00:00Z"};
 const data=reconcileFixtures([stale,old,fresh],fixtures);
 assert.deepEqual(data.results.map(match=>match.score),[[4,3],[2,2],[2,0]]);
 assert.match(data.results[0].aggregate,/6–5/);
 assert.deepEqual(data.upcoming.map(match=>match.opponent),[forca]);
});
test("a real CMS final replaces the provisional fixture and is removed when completed",()=>{
 const final={opponent:forca,stage:"Final",matchStatus:"SCHEDULED",kickoffAt:"2026-12-12T14:00:00Z"};
 assert.deepEqual(reconcileFixtures([final],fixtures).upcoming.map(match=>match.kickoff),[final.kickoffAt]);
 assert.deepEqual(reconcileFixtures([{...final,matchStatus:"COMPLETED",clubScore:2,opponentScore:1}],fixtures).upcoming,[]);
 assert.deepEqual(reconcileFixtures([{...final,kickoffAt:null,matchStatus:"COMPLETED"}],fixtures).upcoming,[]);
 assert.deepEqual(reconcileFixtures([{...final,kickoffAt:null,matchStatus:"POSTPONED"}],fixtures).upcoming,[]);
});
test("the matching stale story is replaced while unrelated CMS news is preserved",()=>{
 const other={slug:"other"};
 const articles=reconcileNews([{slug:"semi-final",title:"Old" },other],news);
 assert.equal(articles.length,2);
 assert.equal(articles[0].url,"/news/semi-final");
 assert.match(articles[0].title,/4–3/);
 assert.equal(articles[1],other);
});
