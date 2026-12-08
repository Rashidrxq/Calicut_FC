import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { teamIdentity, scoreboardCrest, fixtureBadge } from "../src/lib/teams.js";
import { dateLabel, articleHref } from "../src/lib/editorial-format.js";
const fixtures=JSON.parse(readFileSync(new URL("../data/fixtures.json",import.meta.url),"utf8"));
test("all existing league clubs have unique codes and existing crest assets",()=>{const teams=fixtures.leagueClubs.map(teamIdentity);assert.ok(teams.every(Boolean));assert.equal(new Set(teams.map(t=>t.code)).size,teams.length);assert.equal(new Set(teams.map(t=>t.crest)).size,teams.length);for(const t of teams)assert.ok(existsSync(new URL("../public/"+t.crest,import.meta.url)));assert.equal(teamIdentity("constructor"),null);assert.equal(teamIdentity("Unknown"),null);});
test("preserves compact scoreboard and fixture badge policies",()=>{assert.equal(scoreboardCrest("Calicut FC"),"crest.webp");assert.equal(scoreboardCrest("Forca Kochi FC"),"kochi.webp");assert.equal(scoreboardCrest("Kannur Warriors FC"),undefined);assert.deepEqual(fixtureBadge("Kannur Warriors FC"),["opponents/kannur.webp","KWF"]);assert.deepEqual(fixtureBadge("Calicut FC"),[null,"Cal"]);assert.deepEqual(fixtureBadge("Unknown"),[null,"Unk"]);});
test("editorial dates retain IST and legacy story links retain clean URLs",()=>{assert.equal(dateLabel("2026-11-26"),"26 Nov 2026");assert.equal(dateLabel("2026-11-26T20:00:00Z"),"27 Nov 2026");assert.equal(articleHref({url:"#/club"}),"/club");assert.equal(articleHref({url:"https://example.com/story"}),"https://example.com/story");});

import { liveNewsArticles, newsSlug, parseNewsBody, sourceLink, staticNewsArticle } from "../src/lib/news-reader.js";
test("every fallback story gets a clean internal reading URL and keeps external credit",()=>{
 const story=staticNewsArticle({title:"Three for Urruti. A shield for Calicut.",url:"https://example.com/report",source:"Example"});
 assert.equal(story.url,"/news/three-for-urruti-a-shield-for-calicut");
 assert.equal(story.sourceUrl,"https://example.com/report");
 assert.equal(newsSlug("news/three-for-urruti-a-shield-for-calicut"),story.slug);
 assert.equal(newsSlug("news/../admin"),null);
 assert.equal(sourceLink("//malicious.example"),null);
 assert.equal(sourceLink("javascript:alert(1)"),null);
});
test("CMS body and slug take precedence and attribution is separated from text",()=>{
 const old=staticNewsArticle({slug:"semi-final",title:"Older title",date:"2026-12-06",sourceUrl:"https://example.com/report",body:["Old body"]});
 const [article,...rest]=liveNewsArticles([
 {slug:"semi-final",title:"New title",summary:"Summary",body:"Opening.\n\nSecond paragraph.\n\nSource: Reporter (https://example.org/live)",status:"PUBLISHED",publishedAt:"2026-12-03T07:00:00Z"},
 {slug:"draft",title:"Don't show",status:"DRAFT"}
 ],[old]);
 assert.deepEqual(rest,[]);
 assert.equal(article.url,"/news/semi-final");
 assert.equal(article.title,"New title");
 assert.deepEqual(article.body,["Opening.","Second paragraph."]);
 assert.equal(article.date,"2026-12-06");
 assert.equal(article.sourceName,"Reporter");
 assert.equal(article.sourceUrl,"https://example.org/live");
 assert.deepEqual(parseNewsBody(null).paragraphs,[]);
});
